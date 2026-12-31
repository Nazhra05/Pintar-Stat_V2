"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { THERMO, team } = require("./fixture.cjs");

const code = (count, first) => `${Array.from({ length: count }, (_, i) => `exports.a${i} = ${i === 0 ? first : i};`).join("\n")}\n`;

test("the next review reads what is different and follows the findings", () => {
  const { repo, main, member } = team("again", "claude");
  const write = (text) => {
    main.edit("tools/helper.cjs", text);
    main.inspect();
    main.record("self");
  };
  const reviewer = (n) => {
    const one = member(n, "reviewer");
    one.load(THERMO);
    return one;
  };
  main.load("deslop");
  write(code(200, 0));
  const first = reviewer(1);
  first.inspect();
  assert.match(first.note("finding block", "tools/helper.cjs:1 zero is not a valid start").hookSpecificOutput.additionalContext, /F1/);
  first.note("finding note", "tools/helper.cjs:2 the names could say more");
  first.record("code", "fail", "tools/helper.cjs:1 see F1, the start has to change");
  const before = repo.status().revision;
  assert.match(main.note("closed F1", "tools/helper.cjs:1 the author thinks it is solved"), /separate reviewer/);

  write(code(200, 1));
  assert.deepEqual(repo.status().open, ["code", "checks", "F1"]);
  const whole = repo.qa("inspect").out;
  const part = repo.qa("inspect", "--since", before).out;
  assert.ok(whole.includes("open F1: tools/helper.cjs:1 zero") && whole.includes(`--since ${before}`), "the first page tells where to go on");
  assert.ok(part.includes("+exports.a0 = 1;") && !part.includes("exports.a100") && part.length < whole.length / 3);

  const now = repo.status().revision;
  assert.match(repo.qa("inspect", "--since", now).text, /is the current one/);
  const circle = member(3, "worker");
  circle.load("deslop");
  circle.inspect(before);
  repo.write("tools/helper.cjs", code(200, 0));
  circle.inspect(now);
  assert.match(circle.record("self"), /Read every page first/, "two differences from each other are not the whole");
  repo.write("tools/helper.cjs", code(200, 1));

  const second = reviewer(2);
  const brief = second.hook("SubagentStart", {}).hookSpecificOutput.additionalContext;
  assert.ok(brief.includes(`--since ${before}`) && brief.includes("open F1"), "the new reviewer starts with what is left to look at");
  assert.match(second.record("code"), /Read every page first/);
  second.inspect(before);
  assert.match(second.record("code"), /Still open: F1/);
  assert.match(second.note("closed F9", "tools/helper.cjs:1 a finding that does not exist"), /no finding F9/);
  second.note("closed F1", "tools/helper.cjs:1 starts at one now, nothing else reads it");
  second.record("code");
  assert.deepEqual(repo.status().open, ["checks"]);
  assert.equal(repo.git("diff", "--cached", "--name-only"), "", "the index stays as it was");

  write(code(200, 1).replaceAll("exports.a", "exports.b"));
  assert.match(repo.qa("inspect", "--since", before).text, /Too much is different/);
  repo.git("commit", "-q", "--no-verify", "-am", "the next task starts here");
  repo.write("tools/helper.cjs", code(200, 2));
  assert.match(repo.qa("inspect", "--since", before).text, /not part of this task/);
});
