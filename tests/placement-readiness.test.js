const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateReadiness } = require("../src/services/placementReadiness");
test("returns a complete readiness checklist", () => {
  const result=calculateReadiness({name:"A",email:"a@b.c",department:"IT",skills:"Java,SQL,JS",resumeUrl:"x"},{applications:1,practiceSessions:3});
  assert.equal(result.score,100);
  assert.deepEqual(result.missing,[]);
});
test("reports missing preparation items", () => assert.equal(calculateReadiness({},{}).score,0));
test("supports resume completion supplied by the profile service", () => assert.equal(calculateReadiness({name:"A",email:"a@b.c",department:"IT",skills:["Java","SQL","Git"]},{resumeComplete:true,applications:1,practiceSessions:3}).score,100));
