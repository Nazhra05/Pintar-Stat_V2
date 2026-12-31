"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { beyondReview, gitRefusal, reads, writeTargets } = require("../shell.cjs");

test("shell commands: targets, Git and reading", () => {
  const folder = path.resolve("/work");
  const targets = {
    "grep x src/a.ts >/dev/null 2>&1": [],
    "echo hi >> \"src/a b.ts\"": ["src/a b.ts"],
    "sed -n 1p src/a.ts": [],
    "sed -i 's/a/b/' README.md": ["README.md"],
    "sed -Ei.bak -e s/a/b/ src/a.ts": ["src/a.ts"],
    "cp x.ts src/b.ts": ["src/b.ts"],
    "cd src && rm -rf old && touch new.ts": ["src/old", "src/new.ts"],
    "rm -r src/old": ["src/old"],
    "touch -d yesterday src/a.ts": ["src/a.ts"],
    "mv -t src a.ts": ["src", "a.ts"],
    "perl -0pi -e s/a/b/ src/a.ts": ["src/a.ts"],
    "rm x.md -ErrorAction SilentlyContinue": ["x.md"],
    "del src/a.ts; ri src/b.ts": ["src/a.ts", "src/b.ts"],
    "cat x > \"$OUT/probe.mjs\"": [],
    "cd \"$OUT\" && touch probe.mjs": [],
    "touch ~/a.ts": [],
    "Set-Content -Path src/a.ts -Value x": ["src/a.ts"],
    "Remove-Item x.ts -Recurse -ErrorAction SilentlyContinue": ["x.ts"],
    "New-Item -ItemType Directory docs/x": ["docs/x"],
    "Get-Date | Out-File -Encoding utf8 a.md": ["a.md"],
    "echo don'\\''t > a.ts": ["a.ts"],
    "# it's a note\nrm src/a.ts": ["src/a.ts"],
    "git commit -F - <<'EOF'\nuse a > b\nEOF": [],
    "node - <<'E'\nnode tools/ps-qa.cjs record x > src/a.ts\nE\nls": [],
  };
  for (const [command, files] of Object.entries(targets)) assert.deepEqual(writeTargets(command, folder), files.map((file) => path.join(folder, file)), command);
  if (process.platform === "win32") assert.equal(path.relative("C:\\work", writeTargets("rm /c/work/a.ts", folder)[0]), "a.ts");
  for (const command of ["git commit -anm x", "git push --no-verify", "git -c core.hooksPath=/x commit", "git config core.hooksPath x", "npm test && git commit -m x", "git commit -m x && git push", "# it's ready\ngit commit -m x && git push", "echo it's && git commit --no-verify", "# it's one\ngit commit -m 'x' && git push"]) {
    assert.ok(gitRefusal(command, false), command);
  }
  for (const command of ["git add a && git commit -m \"run npm test, then git push\"", "git config --get core.hooksPath", "git push -n origin main", "printf 'npx oxlint' > a.md && git commit -m x"]) {
    assert.equal(gitRefusal(command, false), null, command);
  }
  assert.ok(gitRefusal("git commit -m x", true));
  for (const command of ["git -C . diff HEAD | head -5", "rg x src", "node tools/ps-qa.cjs status"]) assert.equal(beyondReview(command), null, command);
  for (const command of ["git diff > x", "git diff --output=x", "node -e 1", "find . -delete", "node tools/ps-qa.cjs uninstall", "git checkout -- a"]) assert.ok(beyondReview(command), command);
  assert.equal(reads("git status | head -3"), true);
  assert.equal(reads("node .claude/skills/verify-pintar-stat/scripts/control.mjs drive x"), false);
});
