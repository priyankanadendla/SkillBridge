const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateEligibility } = require("../src/services/eligibilityRules");
test("eligibility reports missing skills and year constraints", () => {
  const result = evaluateEligibility({ skills: "Java", graduation_year: 2028, department: "IT" }, { skills: "Java, SQL", min_graduation_year: 2026, department: "IT" });
  assert.equal(result.eligible, false);
  assert.deepEqual(result.reasons[0].details, ["sql"]);
});
test("eligible students receive matched skills", () => {
  const result = evaluateEligibility({ skills: "Java, SQL", graduation_year: 2027 }, { skills: "java,sql" });
  assert.equal(result.eligible, true);
  assert.equal(result.matchedSkills.length, 2);
});
test("supports array skills and CGPA rules", () => {
  const result = evaluateEligibility({ skills: ["Java", "SQL"], cgpa: 6 }, { skills: ["Java"], minCgpa: 7 });
  assert.equal(result.eligible, false);
  assert.ok(result.reasons.some(item => item.code === "CGPA_BELOW_MINIMUM"));
});
test("reports missing graduation year when a year rule exists", () => {
  assert.equal(evaluateEligibility({}, { min_graduation_year: 2026 }).eligible, false);
});
