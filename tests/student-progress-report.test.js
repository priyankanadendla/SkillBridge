const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildStudentProgressReport } = require("../src/services/studentProgressReport");
test("combines student readiness and placement progress", () => {
  const result=buildStudentProgressReport({profile:{id:3,name:"Sam",email:"s@example.com",department:"IT",graduation_year:2027,skills:"Java,SQL,Git,HTML,CSS"},applications:[{status:"Selected"},{status:"Applied"}],goals:[{status:"active"}],tasks:[{status:"completed"},{status:"in_progress"}],sessions:[{score:4}]});
  assert.equal(result.applications.selected,1);
  assert.equal(result.goals.active,1);
  assert.equal(result.learning.completionPercent,50);
  assert.equal(result.interviewPractice.averageScore,4);
});
test("handles missing collections safely", () => {
  const result=buildStudentProgressReport();
  assert.equal(result.applications.total,0);
  assert.equal(result.learning.total,0);
  assert.equal(result.interviewPractice.sessions,0);
});
test("ignores completed goals when counting active goals", () => {
  const result=buildStudentProgressReport({goals:[{status:"completed"},{status:"active"}]});
  assert.equal(result.goals.active,1);
  assert.equal(result.goals.completed,1);
});
