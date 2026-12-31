"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { THERMO, UID, agent, review, team } = require("./fixture.cjs");

test("a small change of the sign-in needs an independent review, and a failed one stays", () => {
  const { repo, main, member } = team("auth", "claude");
  main.load("deslop");
  main.edit("src/domain/account/login.ts", "export const allowed = true;\n");
  main.inspect();
  main.record("self");
  assert.deepEqual(repo.status().open, ["code", "checks"]);
  const first = member(1, "reviewer");
  first.load(THERMO);
  first.inspect();
  assert.match(first.record("code", "pass", "src/domain/account/login.ts:99 looked at the condition"), /real path:line/);
  assert.match(first.record("code", "pass", "README.md:1 looked at the condition"), /real path:line/);
  assert.match(first.record("code", "fail"), /Record what has to change first/);
  first.note("finding block", "src/domain/account/login.ts:1 everybody is let in without a check");
  first.record("code", "fail", "src/domain/account/login.ts:1 everybody is let in without a check");
  const second = member(2, "reviewer");
  assert.match(review(second, "code", THERMO), /Still open: F1/);
  second.note("closed F1", "src/domain/account/login.ts:1 seems fine to me on second thought");
  second.record("code");
  assert.ok(repo.status().open.includes("code"), "another reviewer does not erase the verdict on the same code");
  main.edit("src/domain/account/login.ts", "export const allowed = Boolean(process.env.USER);\n");
  assert.match(JSON.stringify(repo.status().earlierFailures), /everybody is let in.*"closed":false/);
});

test("a screen gets its code review while the look of the owner is still open, also in the next session", () => {
  const { repo, main, member } = team("screen", "claude");
  main.load("deslop");
  main.load("impeccable");
  main.edit("src/card.tsx", "export const Card = () => null;\n");
  main.inspect();
  main.record("self");
  const reviewer = member(1, "reviewer");
  review(reviewer, "code", THERMO);
  assert.deepEqual(repo.status().open, ["ui", "checks"]);
  assert.match(reviewer.record("ui"), /Load better-interface/);
  const later = main.hook("SessionStart", { session_id: UID(9), source: "startup" });
  assert.match(later.hookSpecificOutput.additionalContext, /still need ui, checks/);
  const blocked = repo.qa("verify");
  assert.equal(blocked.code, 2);
  assert.match(blocked.text, /BLOCKED: name the journeys that show src\/card\.tsx/);
});

test("Antigravity: a child whose start was not seen is nobody", () => {
  const { repo, main } = team("stranger", "ag");
  main.load("deslop");
  main.edit("src/domain/account/login.ts", "export const allowed = true;\n");
  const stranger = agent(repo, "ag", UID(7), "reviewer");
  repo.write(".agents/agents/reviewer.md", "role\n");
  stranger.read(".agents/agents/reviewer.md");
  stranger.load(THERMO);
  stranger.inspect();
  assert.match(stranger.record("code"), /this is "unknown"/);
  assert.match(stranger.mayEdit("src/domain/account/login.ts"), /not by "unknown"/);
});

test("other roles do not write code, and code changed by a command has an author", () => {
  const { repo, main, member } = team("roles", "claude");
  assert.match(member(1, "general-purpose").mayEdit("src/domain/account/login.ts"), /Dispatch one of those/);
  const reviewer = member(2, "reviewer");
  assert.equal(reviewer.mayRun("node .claude/skills/verify-pintar-stat/scripts/control.mjs drive x.mjs"), "yes");
  for (const command of ["cat x > src/domain/account/login.ts", "rm src/domain/account/login.ts", "node -e 1"]) assert.match(reviewer.mayRun(command), /only reads/);

  assert.equal(main.mayRun("node change.js"), "yes");
  repo.write("src/domain/account/login.ts", "export const allowed = 1;\n");
  const answer = main.hook("PostToolUse", { tool_name: "Bash", tool_input: { command: "node change.js" }, tool_use_id: `${UID(0)}-call`, tool_response: { stdout: "" } });
  assert.match(answer.hookSpecificOutput.additionalContext, /changed code outside the edit tools/);
  assert.deepEqual(main.stop({ session_id: UID(9) }), {}, "nobody is asked for work of another session");
  assert.match(JSON.stringify(main.stop()), /self, code, checks/, "the own session is");
});
