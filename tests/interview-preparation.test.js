const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildPreparationPlan } = require("../src/services/interviewPreparation");
test("tracks completed preparation topics", () => assert.equal(buildPreparationPlan("SDE",["company-research"]).completionPercent,20));
test("lists remaining topics", () => assert.equal(buildPreparationPlan("Dev",[]).remaining.length,5));
test("trims role name", () => assert.equal(buildPreparationPlan(" SDE ").role,"SDE"));
test("provides guidance and next incomplete topic", () => {
  const result=buildPreparationPlan("SDE",["company-research"]);
  assert.ok(result.tasks[0].guidance);
  assert.equal(result.nextTask,"role-fundamentals");
});
