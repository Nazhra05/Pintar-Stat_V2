"use strict";
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { UID, agent, env, team } = require("./fixture.cjs");

test("what the gate cannot read is refused for an edit and let through for a repair", () => {
  const { repo, main } = team("broken", "claude");
  assert.match(main.hook("PreToolUse", { session_id: undefined, tool_name: "Edit", tool_input: {} }).hookSpecificOutput.permissionDecisionReason, /did not say which agent/);
  repo.write("tools/ps-qa/gate.cjs", "syntax error here");
  for (const client of ["claude", "ag"]) {
    const other = agent(repo, client, UID(0), "main");
    assert.match(other.mayEdit("src/domain/account/login.ts"), /does not run/);
    assert.equal(other.mayEdit("tools/ps-qa/gate.cjs"), "yes");
    assert.equal(other.mayRun("git status"), "yes");
  }
});

test("one local setting switches everything on and off, and hooks of others stay", () => {
  const { repo, main } = team("setup", "claude");
  assert.match(main.mayEdit("src/domain/account/login.ts"), /load deslop/);
  assert.match(main.mayRun("node tools/ps-qa.cjs uninstall"), /Only the owner/);
  assert.match(main.mayRun("node tools/ps-qa.cjs status; node tools/ps-qa.cjs uninstall"), /Only the owner/);
  assert.match(main.mayRun(`node tools/ps-qa.cjs status && node tools/ps-qa.cjs record self pass ${"0".repeat(64)} "src/domain/account/login.ts:1 looked at the condition"`), /One command/);
  assert.match(main.mayRun("rm -r .git/ps-qa"), /Evidence/);
  assert.equal(JSON.parse(repo.qa("uninstall").out).on, false);
  assert.equal(main.mayEdit("src/domain/account/login.ts"), "yes");
  assert.match(main.hook("SessionStart", {}).hookSpecificOutput.additionalContext, /gate is off/);
  assert.equal(repo.git("status", "--short"), "", "no file of the repository changes");
  repo.write(".git/hooks/pre-commit", "#!/bin/sh\n");
  assert.match(repo.qa("install").text, /active already: pre-commit/);
  repo.git("config", "core.hooksPath", "elsewhere");
  assert.match(repo.qa("install").text, /core\.hooksPath is elsewhere/);
});

// Read from the index: Windows has no executable bit on disk, and Linux and macOS skip a hook without it
test("the Git hooks of the project are executable and end their lines with LF", () => {
  const root = path.resolve(__dirname, "..", "..", "..");
  const files = spawnSync("git", ["ls-files", "--format=%(objectmode) %(eolinfo:index) %(eolattr) %(path)", ".githooks-pintar"], { cwd: root, env, encoding: "utf8" }).stdout;
  assert.deepEqual(files.trim().split("\n"), ["pre-commit", "pre-push"].map((name) => `100755 lf text eol=lf .githooks-pintar/${name}`));
});

// The configuration of the project itself
test("both clients call the gate at every moment, beside what was there before", () => {
  const root = path.resolve(__dirname, "..", "..", "..");
  const load = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  const calls = (groups, client) => JSON.stringify(groups ?? "").includes("ps-qa.cjs") && JSON.stringify(groups).includes(client);
  const claude = load(".claude/settings.json");
  for (const event of ["SessionStart", "SubagentStart", "PreToolUse", "PostToolUse", "PostToolUseFailure", "SubagentStop", "Stop"]) assert.ok(calls(claude.hooks[event], "claude"), event);
  assert.equal(claude.hooks.PreToolUse.find(({ matcher }) => /Edit/.test(matcher)).hooks[0].onFailure, "block");
  assert.deepEqual(claude.permissions.deny, ["Read(.env)", "Read(.env.local)"]);
  const antigravity = load(".agents/hooks.json");
  for (const event of ["SessionStart", "PreToolUse", "PostToolUse", "Stop"]) assert.ok(calls(antigravity["pintar-qa"][event], " ag"), event);
  assert.match(antigravity["env-guard"].PreToolUse[0].hooks[0].command, /env-guard\.js/);
  const guard = (file) => JSON.parse(spawnSync(process.execPath, [path.join(root, "tools/env-guard.js")], { input: JSON.stringify({ toolCall: { args: { Path: file } } }), encoding: "utf8" }).stdout).decision;
  assert.equal(guard("C:\\x\\.env"), "deny");
  assert.equal(guard(".env.example"), "allow");
});
