"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { team } = require("./fixture.cjs");

const lines = (count, text) => `${Array.from({ length: 60 }, (_, i) => (i < count ? `// ${text} ${i}` : `// line ${i}`)).join("\n")}\n`;

test("only a small change of ordinary code goes without an independent review", () => {
  const { repo, main } = team("risk", "claude");
  const needs = (why, files) => {
    for (const [file, text] of Object.entries(files)) repo.write(file, text);
    const { open } = repo.status();
    repo.git("checkout", "-q", "--", ".");
    repo.git("clean", "-q", "-f", "-d");
    return [why, open.join(" ")];
  };
  const card = "src/components/card.tsx";
  const cases = [
    [needs("20 lines rewritten", { [card]: lines(20, "new") }), "self checks"],
    [needs("21 lines rewritten", { [card]: lines(21, "new") }), "self code ui checks"],
    [needs("a new file", { "src/components/other.tsx": "export {};\n" }), "self code ui checks"],
    [needs("an account rule", { "src/domain/account/login.ts": "export const allowed = 1;\n" }), "self code checks"],
    [needs("a page, which checks the access itself", { "src/app/profil/page.tsx": "// one word\n" }), "self code ui checks"],
    [needs("a part every Langkah uses", { "src/components/langkah/ila/shell.tsx": "// one word\n" }), "self code ui checks"],
    [needs("a kind of file nobody named", { [card]: lines(1, "new"), "something.unknown": "x\n" }), "self code ui checks"],
    [needs("the harness", { "tools/helper.cjs": "module.exports = 1;\n" }), "self code checks"],
    [needs("a new test beside it", { [card]: lines(5, "new"), "src/components/new.test.ts": lines(60, "test") }), "self checks"],
    [needs("a test emptied", { "src/components/card.test.ts": "" }), "self code checks"],
  ];
  for (const [[why, open], expected] of cases) assert.equal(open, expected, why);

  repo.write(card, lines(3, "small"));
  main.load("deslop");
  main.inspect();
  main.note("self pass", "src/components/card.tsx:1 three lines, nothing left over from before");
  assert.equal(repo.qa("verify", "--journey", "belajar").code, 2, "a screen still needs its journey");
  repo.write(".claude/skills/verify-pintar-stat/journeys/belajar.mjs", "export default 1;\n");
  repo.git("add", ".claude");
  repo.git("commit", "-q", "--no-verify", "-m", "journey");
  main.load("deslop");
  main.inspect();
  main.note("self pass", "src/components/card.tsx:1 three lines, nothing left over from before");
  assert.equal(repo.qa("verify", "--journey", "belajar").code, 0);
  repo.git("add", ".");
  repo.git("commit", "-q", "-m", "small");
  assert.match(repo.run("git", ["push", "origin", "main"]).text, /was not verified/, "the journey was not");
});
