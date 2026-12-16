const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluate } = require("../../src/services/placement-wave2/eligibilityAudit");
test("passes a profile that meets every supplied rule", () => {
  const result = evaluate({ cgpa: 8, branch: "IT", skills: ["Java"], backlogs: 0, graduationYear: 2027 },
    { minCgpa: 7, branches: ["IT"], skills: ["java"], maxBacklogs: 0, graduationYears: [2027] });
  assert.equal(result.eligible, true);
  assert.equal(result.passedRules, 5);
});
test("explains each failed rule", () => {
  const result = evaluate({ cgpa: 5, branch: "ECE" }, { minCgpa: 7, branches: ["IT"] });
  assert.deepEqual(result.failedRules, ["minCgpa", "branch"]);
});
test("treats an empty rule set as eligible", () => {
  assert.equal(evaluate({}, {}).eligible, true);
});
test("does not silently pass invalid CGPA or missing required skills", () => {
  const result = evaluate({ cgpa: "not-a-number", skills: [] }, { minCgpa: 6, skills: ["Java"] });
  assert.equal(result.eligible, false);
  assert.ok(result.failedRules.includes("skills"));
});
