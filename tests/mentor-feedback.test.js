const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeMentorFeedback, summarizeMentorFeedback } = require("../src/services/mentorFeedback");
test("validates rubric scores and normalizes feedback", () => {
  const result=normalizeMentorFeedback({communication:5,technicalGuidance:4,preparedness:3,actionability:4,comment:" Helpful ",tags:["CV","CV","practice"]});
  assert.equal(result.average,4);
  assert.deepEqual(result.tags,["cv","practice"]);
});
test("rejects invalid rating dimensions", () => assert.throws(()=>normalizeMentorFeedback({communication:6}),/1 to 5/));
test("summarizes average feedback and common tags", () => {
  const result=summarizeMentorFeedback([{average:4,tags:["cv"]},{average:2,tags:["cv","practice"]}]);
  assert.equal(result.average,3);
  assert.equal(result.commonTags[0].tag,"cv");
});
test("handles an empty feedback collection", () => assert.equal(summarizeMentorFeedback([]).average,0));
