const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createLearningPlan, updateTaskStatus, summarizeTasks } = require("../../src/services/placement-wave3/learningPlan");
test("normalizes task data and calculates plan totals", () => {
  const plan = createLearningPlan({ studentId: " s1 ", goal: " Backend role ", items: [{ title: "Node", estimatedHours: 3 }] });
  assert.equal(plan.studentId, "s1");
  assert.equal(plan.goal, "Backend role");
  assert.equal(plan.totalEstimatedHours, 3);
  assert.equal(plan.summary.remaining, 1);
});
test("requires a student and a goal", () => {
  assert.throws(() => createLearningPlan({ studentId: "s1" }), /goal is required/);
  assert.throws(() => createLearningPlan({ goal: "Backend" }), /studentId is required/);
});
test("rejects invalid hours, duplicate IDs and malformed task lists", () => {
  assert.throws(() => createLearningPlan({ studentId: "s1", goal: "x", items: [{ title: "x", estimatedHours: -1 }] }));
  assert.throws(() => createLearningPlan({ studentId: "s1", goal: "x", items: [{ id: "a", title: "a" }, { id: "a", title: "b" }] }));
  assert.throws(() => createLearningPlan({ studentId: "s1", goal: "x", items: {} }));
});
test("updates a task and recalculates progress immutably", () => {
  const plan = createLearningPlan({ studentId: "s1", goal: "x", items: [{ id: "t1", title: "Read" }] });
  const next = updateTaskStatus(plan, "t1", "completed");
  assert.equal(next.summary.completionPercent, 100);
  assert.equal(plan.summary.completionPercent, 0);
  assert.throws(() => updateTaskStatus(plan, "missing", "completed"), /not found/);
});
test("summarizes empty task collections", () => {
  assert.deepEqual(summarizeTasks([]), { total: 0, completed: 0, inProgress: 0, remaining: 0, estimatedHours: 0, completionPercent: 0 });
});
