"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plan, stateOf } = require("../verify.cjs");

// Against the journeys of the project itself
test("which checks apply follows from the changed files", () => {
  assert.deepEqual(plan(["tools/ps-qa.cjs"], []), { blocked: null, harness: true, tests: false, app: false, journeys: [] });
  assert.deepEqual(plan(["src/domain/account/admin.ts"], []), { blocked: null, harness: false, tests: true, app: true, journeys: [] });
  assert.deepEqual(plan(["src/domain/account/admin.test.ts"], []), { blocked: null, harness: false, tests: true, app: false, journeys: [] });
  assert.deepEqual(plan(["something.unknown"], []), { blocked: null, harness: false, tests: true, app: true, journeys: [] }, "unknown gets everything");
  assert.deepEqual(plan(["src/components/langkah/langkah-1-1.tsx", "src/domain/learning/kelas-1-1.ts", "src/domain/learning/kelas-0-3.ts"], []).journeys, ["langkah-1-1", "sensus-survei-kompromin"]);
  assert.match(plan(["src/components/home/beranda.tsx"], []).blocked, /name the journeys that show src\/components\/home\/beranda\.tsx/);
  assert.deepEqual(plan(["src/components/home/beranda.tsx"], ["belajar"]).journeys, ["belajar"]);
  const helper = plan([".claude/skills/verify-pintar-stat/scripts/control.mjs"], []);
  assert.ok(helper.app && helper.journeys.length, "the helper is tried, not only linted");
  assert.match(plan(["src/components/home/beranda.tsx"], ["nothing"]).blocked, /no journey named nothing/);
});

test("a journey runs from the seed state its first lines name", () => {
  const states = { "all-open": "new", auth: "new", "langkah-0-4": "step-4", "langkah-1-1": "kelas-1", "langkah-7-3": "course-done", "two-parts": "new" };
  for (const [journey, state] of Object.entries(states)) assert.equal(stateOf(journey), state, journey);
});
