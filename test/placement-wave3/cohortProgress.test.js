const { test } = require("node:test");
const assert = require("node:assert/strict");
const { summarize } = require("../../src/services/placement-wave3/cohortProgress");
test("aggregates student and task progress", () => {
  const result = summarize([{ id: "s1", completedTasks: 2, totalTasks: 4 }, { id: "s2", completedTasks: 4, totalTasks: 4 }]);
  assert.equal(result.progressPercent, 75);
  assert.equal(result.completedTasks, 6);
  assert.equal(result.distribution.complete, 1);
});
test("handles an empty cohort", () => {
  assert.equal(summarize([]).progressPercent, 0);
  assert.deepEqual(summarize([]).atRiskStudents, []);
});
test("identifies students below the configured threshold", () => {
  const result = summarize([{ id: "s1", completedTasks: 1, totalTasks: 10 }], { atRiskBelow: 40 });
  assert.deepEqual(result.atRiskStudents, ["s1"]);
});
test("rejects impossible counts, duplicate IDs and invalid thresholds", () => {
  assert.throws(() => summarize([{ id: "s1", completedTasks: 3, totalTasks: 2 }]));
  assert.throws(() => summarize([{ id: "s1" }, { id: "s1" }]), /unique/);
  assert.throws(() => summarize([], { atRiskBelow: 120 }), /0-100/);
});
