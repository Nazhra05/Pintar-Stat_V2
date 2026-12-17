#!/usr/bin/env bash
# Manage a ticket worktree.
# Usage:
#   tools/wt.sh add <repo-alias> <TICKET-ID> [--fresh-deps]
#   tools/wt.sh check <repo-alias> <TICKET-ID>
#   tools/wt.sh land <repo-alias> <TICKET-ID> "<commit-msg>"
#   tools/wt.sh rm <repo-alias> <TICKET-ID>
#   tools/wt.sh status [repo-alias]
#
# Repos and working branches come from tools/workflow.conf:
#   alias|path relative to project root|working branch[|repo-specific install command]
# Worktree: <root>/_wt/<ID>-<alias>, branch t/<ID>.
# Files in COPY_FILES are copied by name only (never read).
# NODE_MODULES_REUSE in workflow.conf: 'auto' (default, link main node_modules when lockfile matches) or 'off'.
# LAND_MODE in workflow.conf: 'merge' (default, merge --no-ff into working branch) or 'pr' (push branch and open PR).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
. "$ROOT/tools/workflow.conf"

usage() {
  echo "usage: wt.sh add|rm|check|land|status <repo-alias> [ID] [args...]; aliases: $(echo "$REPOS" | awk -F'|' 'NF>=3{printf "%s ", $1}')" >&2
  exit 2
}

is_windows() {
  case "$(uname -s 2>/dev/null || true)" in
    MINGW*|MSYS*|CYGWIN*) return 0 ;;
    *) return 1 ;;
  esac
}

is_link_or_junction() {
  local p="$1"
  if [ -L "$p" ]; then
    return 0
  fi
  if is_windows && [ -e "$p" ] && command -v node >/dev/null 2>&1; then
    node -e "const fs=require('fs'); try { process.exit(fs.lstatSync(process.argv[1]).isSymbolicLink() ? 0 : 1); } catch { process.exit(1); }" "$(cygpath -w "$p")"
    return $?
  fi
  return 1
}

unlink_node_modules_link() {
  local wt_dir="$1"
  local nm="$wt_dir/node_modules"
  if ! is_link_or_junction "$nm"; then
    return 0
  fi
  if is_windows; then
    cmd //c rmdir "$(cygpath -w "$nm")" >/dev/null
  else
    rm -f "$nm"
  fi
  if [ -e "$nm" ] || [ -L "$nm" ]; then
    echo "wt.sh: refused to remove worktree because node_modules link could not be unlinked safely: $nm" >&2
    exit 1
  fi
}

# On Windows, Next.js creates .next/.../node_modules/pg-* NTFS reparse points that
# `git worktree remove --force` may leave behind as an empty shell. Only clean up
# after git has unregistered the worktree and only when no files exist outside .next/.
clean_residual_wt_dir() {
  local repo_dir="$1"
  local wt_dir="$2"
  [ -d "$wt_dir" ] || return 0
  case "$wt_dir" in
    "$ROOT/_wt/"*) ;;
    *) return 0 ;;
  esac
  local wt_match="$wt_dir"
  if is_windows; then
    wt_match="$(cygpath -m "$wt_dir")"
  fi
  if git -C "$repo_dir" worktree list --porcelain | grep -Fiqx "worktree $wt_match"; then
    return 0
  fi
  local non_next
  non_next="$(find "$wt_dir" -mindepth 1 -maxdepth 1 ! -name '.next' 2>/dev/null || true)"
  if [ -n "$non_next" ]; then
    echo "wt.sh: residual files outside .next remain in $wt_dir; leaving directory intact for inspection" >&2
    return 0
  fi
  if is_windows; then
    if [ -d "$wt_dir/.next" ]; then
      cmd //c "rd /s /q \"$(cygpath -w "$wt_dir/.next")\"" >/dev/null 2>&1 || true
    fi
    cmd //c "rmdir \"$(cygpath -w "$wt_dir")\"" >/dev/null 2>&1 || true
  else
    rm -rf "$wt_dir/.next" 2>/dev/null || true
    rmdir "$wt_dir" 2>/dev/null || true
  fi
}

prepare_deps() {
  local repo_dir="$1"
  local wt_dir="$2"
  local fresh_deps="$3"
  local reuse_mode="${NODE_MODULES_REUSE:-auto}"

  if [ "$reuse_mode" = "auto" ] && [ "$fresh_deps" != "1" ] \
    && [ -d "$repo_dir/node_modules" ] \
    && [ -f "$repo_dir/package-lock.json" ] \
    && [ -f "$wt_dir/package-lock.json" ] \
    && cmp -s "$repo_dir/package-lock.json" "$wt_dir/package-lock.json"; then
    if is_windows; then
      cmd //c mklink //J "$(cygpath -w "$wt_dir/node_modules")" "$(cygpath -w "$repo_dir/node_modules")" >/dev/null
    else
      ln -s "$repo_dir/node_modules" "$wt_dir/node_modules"
    fi
    echo "deps: linked $repo_dir/node_modules (lockfile matches; use --fresh-deps when changing dependencies)"
    return 0
  fi

  if [ -n "$EFFECTIVE_INSTALL" ]; then
    (cd "$wt_dir" && bash -c "$EFFECTIVE_INSTALL")
    echo "deps: installed via $EFFECTIVE_INSTALL"
  fi
}

ACTION="${1:-}"
[ -n "$ACTION" ] || usage

# Read-only status inspection works with or without an explicit alias.
if [ "$ACTION" = "status" ]; then
  ALIAS="${2:-$(echo "$REPOS" | awk -F'|' 'NF>=3{print $1; exit}')}"
  line="$(printf '%s\n' "$REPOS" | tr -d '\r' | awk -F'|' -v a="$ALIAS" 'NF>=3 && $1==a {print; exit}')"
  [ -n "$line" ] || usage
  REPO_REL="$(printf '%s' "$line" | cut -d'|' -f2 | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
  REPO="$ROOT/$REPO_REL"
  BASE="$(printf '%s' "$line" | cut -d'|' -f3 | tr -d '[:space:]')"

  echo "=== Registered worktrees ($ALIAS, base=$BASE) ==="
  registered_names=""
  while IFS= read -r wt_line; do
    case "$wt_line" in
      "worktree "*)
        wt_path="${wt_line#worktree }"
        wt_branch="$(git -C "$wt_path" symbolic-ref --short HEAD 2>/dev/null || echo "DETACHED")"
        wt_head="$(git -C "$wt_path" rev-parse --short HEAD 2>/dev/null || echo "?")"
        wt_dirty="$(git -C "$wt_path" status --porcelain 2>/dev/null | wc -l | tr -d '[:space:]')"
        wt_ahead="$(git -C "$REPO" rev-list --count "$BASE..$wt_head" 2>/dev/null || echo "0")"
        nm_type="none"
        if is_link_or_junction "$wt_path/node_modules"; then
          nm_type="linked"
        elif [ -d "$wt_path/node_modules" ]; then
          nm_type="copy"
        fi
        printf '  %s  [%s @ %s]  dirty=%s  ahead=%s  node_modules=%s\n' "$wt_path" "$wt_branch" "$wt_head" "$wt_dirty" "$wt_ahead" "$nm_type"
        case "$wt_path" in
          *"/_wt/"*)
            registered_names="${registered_names}$(basename "$wt_path")"$'\n'
            ;;
        esac
        ;;
    esac
  done < <(git -C "$REPO" worktree list --porcelain)

  echo "=== Unregistered directories in _wt/ (read-only) ==="
  found_ghost=0
  if [ -d "$ROOT/_wt" ]; then
    for d in "$ROOT/_wt"/*; do
      [ -d "$d" ] || continue
      name="$(basename "$d")"
      if ! printf '%s' "$registered_names" | grep -Fqx "$name"; then
        found_ghost=1
        echo "  _wt/$name (unregistered leftover)"
      fi
    done
  fi
  [ "$found_ghost" = 0 ] && echo "  (none)"
  exit 0
fi

ALIAS="${2:-}"; ID="${3:-}"
[ -n "$ALIAS" ] && [ -n "$ID" ] || usage
line="$(printf '%s\n' "$REPOS" | tr -d '\r' | awk -F'|' -v a="$ALIAS" 'NF>=3 && $1==a {print; exit}')"
[ -n "$line" ] || usage
REPO_REL="$(printf '%s' "$line" | cut -d'|' -f2 | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
REPO="$ROOT/$REPO_REL"
BASE="$(printf '%s' "$line" | cut -d'|' -f3 | tr -d '[:space:]')"
REPO_INSTALL_CMD="$(printf '%s' "$line" | cut -d'|' -f4- | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
EFFECTIVE_INSTALL="${REPO_INSTALL_CMD:-${INSTALL_CMD:-}}"
MODE="${LAND_MODE:-merge}"
WT="$ROOT/_wt/$ID-$ALIAS"; BR="t/$ID"

case "$ACTION" in
  add)
    FRESH_DEPS=0
    if [ "${4:-}" = "--fresh-deps" ]; then
      FRESH_DEPS=1
    fi
    git -C "$REPO" worktree add -b "$BR" "$WT" "$BASE"
    for f in ${COPY_FILES:-}; do
      if [ -f "$REPO/$f" ]; then
        mkdir -p "$(dirname "$WT/$f")"
        cp "$REPO/$f" "$WT/$f"
      fi
    done
    prepare_deps "$REPO" "$WT" "$FRESH_DEPS"
    echo "worktree: $WT  branch: $BR  base: $BASE"
    ;;
  check)
    git -C "$WT" status --short
    git -C "$WT" diff --stat "$BASE"
    ;;
  land)
    MSG="${4:?commit message required for wt.sh land}"
    case "$MODE" in
      merge)
        cur_br="$(git -C "$REPO" symbolic-ref --short HEAD 2>/dev/null || true)"
        if [ "$cur_br" != "$BASE" ]; then
          echo "wt.sh land: main checkout $REPO is on '${cur_br:-DETACHED}', expected '$BASE'; switch branches first" >&2
          exit 1
        fi
        # Collect files modified or added in the ticket worktree.
        wt_files="$({
          git -C "$WT" diff --name-only "$BASE" 2>/dev/null || true
          git -C "$WT" ls-files --others --exclude-standard 2>/dev/null || true
        } | sort -u)"
        # Check whether any dirty file on main overlaps with files touched by the ticket.
        main_dirty="$({
          git -C "$REPO" diff --name-only HEAD 2>/dev/null || true
          git -C "$REPO" ls-files --others --exclude-standard 2>/dev/null || true
        } | sort -u)"
        overlap=""
        while IFS= read -r mf; do
          [ -z "$mf" ] && continue
          if printf '%s\n' "$wt_files" | grep -Fqx "$mf"; then
            overlap="${overlap}${mf}"$'\n'
          fi
        done <<< "$main_dirty"
        if [ -n "$overlap" ]; then
          echo "wt.sh land: main checkout $REPO has uncommitted changes overlapping this ticket:" >&2
          printf '%s' "$overlap" >&2
          exit 1
        fi
        if [ -n "$main_dirty" ]; then
          echo "wt.sh land: main checkout has unrelated uncommitted changes (zero file overlap); preserving them"
        fi
        git -C "$WT" add -A
        git -C "$WT" commit -m "$MSG"
        if ! git -C "$REPO" merge --no-ff "$BR" -m "Merge branch '$BR' ($ID)"; then
          git -C "$REPO" merge --abort 2>/dev/null || true
          git -C "$WT" reset --soft HEAD~1
          echo "wt.sh land: merge failed; aborted merge on $BASE and restored uncommitted changes in $WT" >&2
          exit 1
        fi
        if git -C "$REPO" diff --name-only HEAD~1 HEAD | grep -Fqx "package-lock.json" && [ -n "$EFFECTIVE_INSTALL" ]; then
          echo "wt.sh land: package-lock.json changed; updating dependencies on $BASE"
          (cd "$REPO" && bash -c "$EFFECTIVE_INSTALL")
        fi
        unlink_node_modules_link "$WT"
        git -C "$REPO" worktree remove --force "$WT"
        clean_residual_wt_dir "$REPO" "$WT"
        git -C "$REPO" branch -d "$BR"
        echo "landed: $ID on $BASE"
        ;;
      pr)
        git -C "$WT" add -A
        git -C "$WT" commit -m "$MSG"
        git -C "$WT" push -u origin "$BR"
        if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
          (cd "$WT" && gh pr create --base "$BASE" --head "$BR" --title "$MSG" --body "Ticket: $ID")
        else
          echo "wt.sh land (pr): pushed branch '$BR' to origin; open a PR targeting '$BASE' (gh CLI not available or not authenticated)."
        fi
        unlink_node_modules_link "$WT"
        git -C "$REPO" worktree remove --force "$WT"
        clean_residual_wt_dir "$REPO" "$WT"
        echo "landed (pr): $ID pushed as $BR targeting $BASE"
        ;;
      *)
        echo "wt.sh land: unknown LAND_MODE '$MODE' (expected 'merge' or 'pr')" >&2
        exit 2
        ;;
    esac
    ;;
  rm)
    # `worktree remove --force` discards uncommitted work. Refuse unless the tree is clean
    # (ignored files such as .env and node_modules do not count) or WT_DISCARD=1.
    dirty="$(git -C "$WT" status --porcelain 2>/dev/null)"
    if [ -n "$dirty" ] && [ "${WT_DISCARD:-0}" != 1 ]; then
      echo "wt.sh rm: $WT has uncommitted changes; commit them or rerun with WT_DISCARD=1:" >&2
      echo "$dirty" >&2
      exit 1
    fi
    unlink_node_modules_link "$WT"
    git -C "$REPO" worktree remove --force "$WT"
    clean_residual_wt_dir "$REPO" "$WT"
    git -C "$REPO" branch -d "$BR"   # refuses if unmerged; use branch -D by hand after deciding
    ;;
  *) usage ;;
esac
