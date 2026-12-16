const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateGoals, sortGoalsByPriority } = require("../src/services/studentGoals");
test("calculates capped goal progress", () => assert.equal(evaluateGoals([{ title: "Apply", target: 10, current: 12 }]).goals[0].progress, 100));
test("summarizes completed and active goals", () => assert.equal(evaluateGoals([{ title: "A", target: 2, current: 2 }, { title: "B", target: 4, current: 1 }]).completed, 1));
test("rejects invalid targets and missing titles", () => {
  assert.throws(() => evaluateGoals([{ title: "x", target: 0, current: 1 }]), RangeError);
  assert.throws(() => evaluateGoals([{ target: 2, current: 1 }]), /title/);
});
test("reports remaining work and sorts by progress", () => {
  const result = evaluateGoals([{ title: "A", target: 10, current: 4 }, { title: "B", target: 10, current: 8 }]);
  assert.equal(result.remainingWork, 8);
  assert.equal(sortGoalsByPriority(result.goals)[0].title, "B");
});
