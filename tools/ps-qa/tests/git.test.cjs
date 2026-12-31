"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { THERMO, review, team } = require("./fixture.cjs");

test("the commit is what was verified, not what lies beside it", () => {
  const { repo, main, member } = team("mixed", "claude");
  main.load("deslop");
  main.edit("tools/helper.cjs", "module.exports = 1;\n");
  main.inspect();
  main.record("self");
  review(member(1, "reviewer"), "code", THERMO);
  assert.equal(repo.qa("verify").code, 0);
  repo.git("add", "tools/helper.cjs");
  repo.write("README.md", "# Other words\n");
  assert.equal(repo.status().ready, true, "a document changes nothing");
  repo.write("tools/other.cjs", "module.exports = 3;\n");
  repo.git("add", "tools/other.cjs");
  const refused = repo.run("git", ["commit", "-m", "mixed"]);
  assert.match(refused.text, /still needs/);
  repo.git("reset", "-q", "--", "tools/other.cjs");
  assert.equal(repo.run("git", ["commit", "-q", "-m", "exact"]).code, 0, "the staged part is what was verified");

  repo.git("add", "README.md");
  assert.equal(repo.run("git", ["commit", "-q", "-m", "docs"]).code, 0);
  repo.git("push", "-q", "origin", "main");

  repo.git("add", "tools/other.cjs");
  repo.git("commit", "-q", "--no-verify", "-m", "past the gate");
  repo.write("README.md", "# Third\n");
  repo.git("commit", "-q", "-am", "docs again");
  assert.match(repo.run("git", ["push", "origin", "main"]).text, /was not verified on this machine: self, code, checks[\s\S]*git reset --soft/);
  assert.match(repo.run("git", ["push", "origin", ":main"]).text, /Deleting main/);
  assert.match(repo.run("git", ["push", "origin", "main:other"]).text, /not main and was not checked/);
});

test("secrets and conflict markers are not committed", () => {
  const { repo } = team("secrets", "claude");
  repo.write(".env.local", "A=1\n");
  repo.git("add", "-f", ".env.local");
  assert.match(repo.run("git", ["commit", "-m", "x"]).text, /Secret files are staged/);
  repo.git("rm", "-q", "--cached", ".env.local");
  repo.write("README.md", "<<<<<<< HEAD\na\n=======\nb\n>>>>>>> x\n");
  repo.git("add", "README.md");
  assert.match(repo.run("git", ["commit", "-m", "x"]).text, /Conflict markers/);
});

test("an amended commit is a new change, and the way out keeps the work", () => {
  const { repo, main, member } = team("amend", "claude");
  const verified = (text) => {
    main.load("deslop");
    main.edit("tools/helper.cjs", text);
    main.inspect();
    main.record("self");
    review(member(1, "reviewer"), "code", THERMO);
    assert.equal(repo.qa("verify").code, 0);
    repo.git("add", ".");
  };
  verified("module.exports = 1;\n");
  repo.git("commit", "-q", "-m", "one");
  repo.git("commit", "-q", "--amend", "-m", "other words");
  verified("module.exports = 2;\n");
  repo.git("commit", "-q", "--amend", "-m", "one and two");
  assert.match(repo.run("git", ["push", "origin", "main"]).text, /git reset --soft/);
  repo.git("reset", "-q", "--soft", "origin/main");
  verified("module.exports = 2;\n");
  repo.git("commit", "-q", "-m", "one and two");
  repo.git("push", "-q", "origin", "main");
});
