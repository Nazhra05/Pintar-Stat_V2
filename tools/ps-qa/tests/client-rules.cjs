// What both clients have in common; each has its own test file, so that they run side by side
"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { THERMO, review, team } = require("./fixture.cjs");

module.exports = (client) => {
  test(`${client}: a change goes from the first edit to the push`, () => {
    const { repo, main, member } = team(`flow-${client}`, client);
    const worker = member(1, "worker");
    assert.match(worker.mayEdit("tools/helper.cjs"), /load deslop/);
    assert.equal(worker.mayEdit("README.md"), "yes");
    worker.load("deslop");
    worker.edit("tools/helper.cjs", "module.exports = 1;\n");
    assert.match(JSON.stringify(worker.stop()), /Open for this change: self/);
    assert.deepEqual(worker.stop(), {}, "asks once per revision");

    repo.git("add", ".");
    assert.match(repo.run("git", ["commit", "-m", "early"]).text, /still needs: self, code, checks/);
    assert.match(String(worker.record("self")), /Read every page first/);
    assert.match(main.mayStart("reviewer"), /Review the change yourself first/);
    assert.equal(main.mayStart("worker"), "yes");
    worker.inspect();
    worker.record("self");
    assert.equal(main.mayStart("reviewer"), "yes");
    assert.deepEqual(repo.status().open, ["code", "checks"]);
    assert.match(worker.record("code"), /separate reviewer subagent/);
    assert.match(main.record("code"), /Read every page first/);

    const reviewer = member(2, "reviewer");
    reviewer.inspect();
    assert.match(reviewer.record("code"), new RegExp(`Load ${THERMO}`));
    assert.match(reviewer.mayEdit("tools/helper.cjs"), /does not write/);
    assert.match(reviewer.mayRun("npm test"), /only reads/);
    review(reviewer, "code", THERMO);
    assert.deepEqual(repo.status().open, ["checks"]);
    assert.equal(repo.qa("verify").code, 0);
    assert.equal(repo.status().ready, true);

    worker.edit("tools/helper.cjs", "module.exports = 2;\n");
    assert.deepEqual(repo.status().open, ["self", "code", "checks"], "a later edit makes all of it stale");
    repo.git("add", ".");
    assert.equal(repo.run("git", ["commit", "-m", "stale"]).code, 1);
    worker.inspect();
    worker.record("self");
    review(reviewer, "code", THERMO);
    assert.equal(repo.qa("verify").code, 0);
    assert.deepEqual(main.shell("git commit -q -m good"), {}, "a commit changes no code, so nobody becomes its author");
    assert.equal(repo.status().files.length, 0);
    assert.deepEqual(main.stop(), {});
    assert.match(worker.mayEdit("tools/helper.cjs"), /load deslop/, "the next task starts without evidence");
    repo.git("push", "-q", "origin", "main");
  });

  test(`${client}: evidence of a skill is its complete text or a successful call`, () => {
    const { repo, main } = team(`skill-${client}`, client);
    const refused = (why) => assert.match(main.mayEdit("src/domain/account/login.ts"), /load deslop/, why);
    main.read(".claude/skills/deslop/SKILL.md", true);
    refused("half of the file");
    repo.write("notes/deslop/SKILL.md", "---\nname: deslop\n---\n");
    main.read("notes/deslop/SKILL.md");
    refused("a file elsewhere with the same name");
    repo.write(".claude/skills/deslop/SKILL.md", "---\nname: something-else\n---\n");
    main.read(".claude/skills/deslop/SKILL.md");
    refused("another skill in that folder");
    repo.git("checkout", "--", ".claude/skills/deslop/SKILL.md");
    if (client === "claude") {
      main.hook("PostToolUse", { tool_name: "Skill", tool_input: { skill: "deslop" }, tool_response: "Unknown skill" });
      refused("a failed call");
      main.hook("PostToolUse", { tool_name: "Skill", tool_input: { skill: "x:deslop" }, tool_response: { success: true, commandName: "x:deslop" } });
      refused("a skill of a plugin with the same last name");
    } else {
      main.hook("PostToolUse", { toolCall: { name: "read_file", args: { Path: path.join(repo.root, ".claude/skills/deslop/SKILL.md") } }, result: "Showing lines 1-3 of 3\n", error: "denied" });
      refused("a failed read");
    }
    main.load("deslop");
    assert.equal(main.mayEdit("src/domain/account/login.ts"), "yes");
    assert.match(main.mayEdit("src/components/langkah/langkah-1-1.tsx"), /impeccable, interactive-learning-architect/);
    main.load("impeccable");
    assert.equal(main.mayEdit("src/components/card.tsx", "// line 1", "// line one"), "yes");
    assert.match(main.mayEdit("src/components/card.css", "color: red;", "transition: opacity 1s;"), /load emil-design-eng/);
  });

  test(`${client}: a turn ends freely when others have it`, () => {
    const { main } = team(`stop-${client}`, client);
    assert.deepEqual(main.stop(), {}, "nothing written");
    main.load("deslop");
    main.edit("src/domain/account/login.ts", "export const allowed = true;\n");
    const pauses = client === "claude"
      ? [{ stop_hook_active: true }, { background_tasks: [{ id: "1" }] }, { last_assistant_message: "Built.\n\nShall I go on?" }]
      : [{ continuationActive: true }, { fullyIdle: false }, { terminationReason: "USER_CANCELED" }, { terminationReason: "ERROR" }, { terminationReason: "MAX_TOKEN_BUDGET_EXCEEDED" }];
    for (const pause of pauses) assert.deepEqual(main.stop(pause), {}, JSON.stringify(pause));
    assert.match(JSON.stringify(main.stop()), /self, code, checks/);
  });
};
