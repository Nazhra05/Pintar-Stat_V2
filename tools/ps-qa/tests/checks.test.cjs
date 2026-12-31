"use strict";
const assert = require("node:assert/strict");
const { execFile, spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { promisify } = require("node:util");
const { test } = require("node:test");
const { SKILLS, UID, env, team } = require("./fixture.cjs");

test("a failed or killed check never counts, and a new file makes a pass stale", async () => {
  const { repo, main } = team("checks", "claude");
  main.load("deslop");
  main.edit("tools/helper.cjs", "module.exports = 'BAD';\n");
  const failed = repo.qa("verify");
  assert.equal(failed.code, 1);
  assert.match(failed.text, /FAIL\s+lint/);
  assert.ok(repo.status().open.includes("checks"));
  main.edit("tools/helper.cjs", "module.exports = 'fine';\n");
  assert.equal(repo.qa("verify", "--quick").code, 0);
  assert.ok(repo.status().open.includes("checks"), "the quick check is not the final one");
  assert.equal(repo.qa("verify").code, 0);
  assert.ok(!repo.status().open.includes("checks"));
  assert.match(JSON.stringify(repo.status().earlierFailures), /lint ended with exit 1.*"closed":true/);

  const slow = spawn(process.execPath, ["tools/ps-qa.cjs", "verify"], { cwd: repo.root, env: { ...env, SLOW: "1" }, stdio: ["ignore", "pipe", "ignore"] });
  await new Promise((resolve) => slow.stdout.on("data", (text) => String(text).includes("pass") && resolve()));
  const second = repo.qa("verify");
  assert.equal(second.code, 2);
  assert.match(second.text, /another verification runs/);
  const closed = new Promise((resolve) => slow.on("close", resolve));
  // Only the verifier dies, as when a client cuts a command off, so it cannot write its own end
  slow.kill("SIGKILL");
  await closed;
  process.kill(Number(fs.readFileSync(path.join(repo.root, ".verify-runs/lint.pid"), "utf8")));
  assert.ok(repo.status().open.includes("checks"), "a killed run takes the earlier pass of the same code away");
  const alive = (pid) => {
    try {
      return process.kill(Number(pid), 0);
    } catch {
      return false;
    }
  };
  const lock = fs.readFileSync(path.join(repo.root, ".verify-runs/qa.lock"), "utf8").trim().split("\n");
  while (lock.some(alive)) await new Promise((resolve) => setTimeout(resolve, 100));

  assert.equal(repo.qa("verify").code, 0);
  repo.write("tools/new.cjs", "module.exports = 1;\n");
  assert.ok(repo.status().open.includes("checks"), "a new file");
});

test("a server that does not come up or does not stop is no pass", () => {
  const { repo } = team("server", "claude");
  repo.write("src/domain/account/login.ts", "export const allowed = 1;\n");
  const verify = (FAILS) => repo.run(process.execPath, ["tools/ps-qa.cjs", "verify"], undefined, { FAILS });
  assert.match(verify("e2e").text, /FAILED: e2e ended with exit 1/);
  assert.equal(fs.existsSync(path.join(repo.root, ".verify-instance.json")), false, "stopped after a failure too");
  assert.match(verify("down").text, /FAILED: the server on port 3100 did not stop/);
  assert.ok(repo.status().open.includes("checks"));
  assert.equal(verify("").code, 0);
  repo.write(".verify-instance.json", "{}");
  assert.equal(verify("").code, 2, "a server of somebody else stays");
  assert.ok(fs.existsSync(path.join(repo.root, ".verify-instance.json")));
  assert.equal(repo.qa("verify", "--quick").code, 0);
});

test("hooks at the same time keep each other's evidence", async () => {
  const { repo, main } = team("parallel", "claude");
  await Promise.all(SKILLS.map((skill) => {
    const child = promisify(execFile)(process.execPath, ["tools/ps-qa.cjs", "claude"], { cwd: repo.root, env });
    child.child.stdin.end(JSON.stringify({ hook_event_name: "PostToolUse", session_id: UID(0), tool_name: "Skill", tool_input: { skill }, tool_response: { success: true, commandName: skill } }));
    return child;
  }));
  assert.equal(main.mayEdit("src/components/langkah/langkah-1-1.tsx", "x", "transition: all 1s"), "yes");
});
