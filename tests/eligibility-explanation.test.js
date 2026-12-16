const { test } = require("node:test");
const assert = require("node:assert/strict");
const { explainEligibility } = require("../src/services/eligibilityExplanation");
test("explains CGPA and skill gaps", () => { const result=explainEligibility({cgpa:6,skills:[]},{minCgpa:7,requiredSkills:["Java"]}); assert.equal(result.eligible,false); assert.equal(result.reasons.length,2); });
test("accepts a matching student", () => assert.equal(explainEligibility({cgpa:8,skills:["Java"]},{minCgpa:7,requiredSkills:["Java"]}).eligible,true));
test("flags inactive opportunities", () => assert.equal(explainEligibility({}, {active:false}).reasons[0].code,"OPPORTUNITY_INACTIVE"));
test("explains department mismatch and normalized skills", () => {
  const result=explainEligibility({department:" ECE ",skills:["Java"]},{department:"IT",requiredSkills:[" java "]});
  assert.ok(result.reasons.some(item=>item.code==="DEPARTMENT_MISMATCH"));
  assert.equal(result.matchedSkills[0],"java");
});
