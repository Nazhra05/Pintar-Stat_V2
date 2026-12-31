"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { THERMO, team } = require("./fixture.cjs");

const code = (count, first) => `${Array.from({ length: count }, (_, i) => `exports.a${i} = ${i === 0 ? first : i};`).join("\n")}\n`;

test("a review of the interface does not build on one of the code", () => {
  const { repo, main, member } = team("kinds", "claude");
  main.load("deslop");
  main.load("impeccable");
  main.edit("src/components/new.tsx", code(200, 0));
  main.inspect();
  main.record("self");
  const coder = member(1, "reviewer");
  coder.load(THERMO);
  coder.inspect();
  coder.record("code");
  const before = repo.status().revision;
  main.edit("src/components/new.tsx", code(200, 1));
  main.inspect(before);
  main.record("self");
  assert.deepEqual(repo.status().open, ["code", "ui", "checks"], "the author may build on what the author read");
  const looker = member(2, "reviewer");
  looker.load("better-interface");
  looker.inspect(before);
  assert.match(looker.record("ui"), /Read every page first/);
  looker.inspect();
  looker.record("ui");
  assert.deepEqual(repo.status().open, ["code", "checks"]);
});

test("a change that shrinks after a failed review keeps its open findings", () => {
  const { repo, main, member } = team("shrink", "claude");
  const card = "src/components/card.tsx";
  const lines = (count) => `${Array.from({ length: 60 }, (_, i) => `// ${i < count ? "new" : "line"} ${i}`).join("\n")}\n`;
  main.load("deslop");
  main.load("impeccable");
  main.edit(card, lines(30));
  main.inspect();
  main.record("self");
  const reviewer = member(1, "reviewer");
  reviewer.load(THERMO);
  reviewer.inspect();
  reviewer.note("finding block", `${card}:1 the first line is wrong`);
  reviewer.record("code", "fail");
  main.edit(card, lines(3));
  assert.deepEqual(repo.status().open, ["self", "checks", "F1"]);
});
