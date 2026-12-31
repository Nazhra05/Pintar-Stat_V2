// What changed, identified by content. The working tree, the index and a commit give the same revision for the same
// code, because all three are read as Git blob ids. Documents are left out, so they never make a review stale.
"use strict";
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

// realpathSync.native also resolves the short names of Windows (MYPCPR~1), which Git never prints
const real = (p) => fs.realpathSync.native(p);
const ROOT = real(path.resolve(__dirname, "..", ".."));
const DELETED = "deleted";

const sha = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const slash = (p) => p.replaceAll("\\", "/");
const nul = (text) => text.split("\0").filter(Boolean);

function check(ok, reason) {
  if (!ok) throw new Error(reason);
}

function git(args, input, env) {
  return execFileSync("git", ["--no-optional-locks", ...args], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: "utf8",
    input,
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
  });
}

// Path inside the repository with forward slashes, or null when it lies outside. The file may not exist yet.
function relative(target) {
  let existing = path.resolve(ROOT, target);
  const missing = [];
  while (!fs.existsSync(existing) && path.dirname(existing) !== existing) {
    missing.unshift(path.basename(existing));
    existing = path.dirname(existing);
  }
  if (!fs.existsSync(existing)) return null;
  const inside = slash(path.relative(ROOT, path.join(real(existing), ...missing)));
  return inside.startsWith("../") || path.isAbsolute(inside) ? null : inside;
}

// Everything that is not a document counts as code, so an unknown kind of file is never checked less.
const isDocument = (p) => /^(docs|reports|tickets|references)\//.test(p) || /\.(md|txt)$/i.test(p);
const isAsset = (p) => /\.(png|jpe?g|webp|avif|gif|svg|ico|mp3|wav|ogg|woff2?|glb)$/i.test(p);
const isTest = (p) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(p);
const isScreen = (p) => isAsset(p) || (/^src\/.*\.(tsx|jsx|css|scss)$/.test(p) && !isTest(p));
const isLesson = (p) => /^src\/(components\/langkah\/|domain\/learning\/kelas-)/.test(p) && !isTest(p);
const isSecret = (p) => /(^|\/)\.env(\.|$)/i.test(p) && !/\.env\.(example|sample|template)$/i.test(p);

// Where a mistake reaches every account, the stored data or many screens. Every page in app/ checks the access itself.
const isGuarded = (p) =>
  /^src\/(infrastructure|app|domain\/(account|beranda)|components\/(auth|shell|langkah\/ila))\//.test(p)
  || /^src\/domain\/learning\/(?!kelas-\d-\d\b)/.test(p);
const isOrdinary = (p) => (/^src\/.*\.(ts|tsx|css)$/.test(p) && !isGuarded(p)) || /^(e2e|\.claude\/skills\/verify-pintar-stat\/journeys)\//.test(p);
const SMALL = { files: 3, lines: 40 };

// Small and ordinary: the writer's own review and the checks are enough. Anything else, also every file of a kind not
// named above, gets an independent review. Lines added to tests are free; lines taken out of them count.
function isSmall(files, created, range) {
  const code = files.filter((file) => !isTest(file));
  if (!files.every(isOrdinary) || code.length > SMALL.files || created.some((file) => !isTest(file))) return false;
  const lines = nul(git(["diff", "--numstat", "-z", "--no-renames", ...range, "--", ...files])).reduce((sum, line) => {
    const [added, removed, file] = line.split("\t");
    return sum + Number(removed) + (isTest(file) ? 0 : Number(added));
  }, 0);
  return lines <= SMALL.lines;
}

function needsOf(files, created, range) {
  if (!files.length) return [];
  if (isSmall(files, created, range)) return ["self", "checks"];
  return [
    ...(files.every(isAsset) ? [] : ["self", "code"]),
    ...(files.some(isScreen) ? ["ui"] : []),
    "checks",
  ];
}

// The code of a commit: blob id by path
const committed = new Map();
function codeOf(commit) {
  if (!committed.has(commit)) {
    const entries = nul(git(["ls-tree", "-r", "-z", commit])).map((line) => {
      const [, blob, file] = /^\d+ \w+ ([0-9a-f]+)\t([\s\S]+)$/.exec(line);
      return [file, blob];
    });
    committed.set(commit, new Map(entries.filter(([file]) => !isDocument(file))));
  }
  return committed.get(commit);
}

const codeId = (code) => sha([...code].sort(([a], [b]) => (a < b ? -1 : 1)));
const headBase = () => codeId(codeOf(git(["rev-parse", "HEAD"]).trim()));

// A revision is the code before and after. Commits that differ only in documents share it.
function describe(commit, blobs, range) {
  const before = codeOf(commit);
  const after = new Map(before);
  for (const [file, blob] of blobs) {
    if (blob === DELETED) after.delete(file);
    else if (!isDocument(file)) after.set(file, blob);
  }
  const files = [...blobs.keys()].filter((file) => before.get(file) !== after.get(file)).sort();
  const base = codeId(before);
  const code = codeId(after);
  let needs;
  return {
    base, code, files, revision: sha([base, code]),
    // Asked for only where it matters, because it costs a Git call
    get needs() {
      return (needs ??= needsOf(files, files.filter((file) => !before.has(file)), range));
    },
  };
}

function assertPlain(mode, file) {
  check(!/^1[26]0000$/.test(mode), `Links and submodules cannot be verified: ${file}`);
}

// Changes against HEAD, of the working tree or of what is staged ("index").
function changes(view = "worktree") {
  const records = nul(git(["status", "--porcelain=v2", "-z", "--branch", "--no-renames", "--untracked-files=all"]));
  const commit = records.find((r) => r.startsWith("# branch.oid "))?.slice("# branch.oid ".length);
  check(commit && commit !== "(initial)", "The repository has no commit yet.");
  const blobs = new Map();
  const toHash = [];
  for (const record of records) {
    if (record[0] === "u") throw new Error("Unresolved merge conflict.");
    if (record[0] === "?" && view === "worktree") {
      const file = record.slice(2);
      check(!file.endsWith("/"), `Nested repository in the working tree: ${file}`);
      toHash.push(file);
    }
    if (record[0] !== "1") continue;
    const [, state, , , modeIndex, modeTree, , blobIndex] = record.split(" ", 8);
    const file = record.split(" ").slice(8).join(" ");
    const [staged, unstaged] = state;
    if (view === "index") {
      if (staged === ".") continue;
      assertPlain(modeIndex, file);
      blobs.set(file, staged === "D" ? DELETED : blobIndex);
    } else {
      assertPlain(modeTree, file);
      if (unstaged === "D" || (staged === "D" && unstaged === ".")) blobs.set(file, DELETED);
      else if (unstaged === ".") blobs.set(file, blobIndex);
      else toHash.push(file);
    }
  }
  const names = toHash.filter((file) => !isDocument(file));
  if (names.length) {
    // Hashing by path applies the line-ending rules, as staging does
    const ids = git(["hash-object", "--stdin-paths"], `${names.join("\n")}\n`).trim().split("\n");
    names.forEach((file, i) => blobs.set(file, ids[i]));
  }
  return describe(commit, blobs, view === "index" ? ["--cached", "HEAD"] : ["HEAD"]);
}

function commitChanges(commit, parent) {
  const parts = nul(git(["diff-tree", "-r", "-z", "--no-renames", "--no-commit-id", parent, commit]));
  const blobs = new Map();
  for (let i = 0; i < parts.length; i += 2) {
    const [, mode, , blob, state] = parts[i].split(" ");
    assertPlain(mode, parts[i + 1]);
    blobs.set(parts[i + 1], state === "D" ? DELETED : blob);
  }
  return describe(parent, blobs, [parent, commit]);
}

module.exports = {
  ROOT, changes, check, commitChanges, git, headBase, isAsset, isDocument, isLesson, isScreen, isSecret, isTest, nul, real, relative, sha,
};
