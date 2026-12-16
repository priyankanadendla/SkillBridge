const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildEmailTemplateData } = require("../src/services/emailTemplateData");
test("builds template data with sanitized text", () => assert.equal(buildEmailTemplateData({student:{name:"<Sam>"}}).studentName,"Sam"));
test("provides safe fallbacks", () => assert.equal(buildEmailTemplateData({}).opportunityTitle,"Opportunity"));
test("marks reference availability", () => assert.equal(buildEmailTemplateData({application:{reference:"APP-1"}}).hasReference,true));
test("supports company field aliases and bounds long values", () => {
  const result=buildEmailTemplateData({opportunity:{company:"Acme",title:"x".repeat(300)}});
  assert.equal(result.companyName,"Acme");
  assert.equal(result.opportunityTitle.length,160);
});
