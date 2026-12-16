const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeDomain, isAllowedCompanyEmail, filterAllowedCompanyEmails } = require("../src/services/companyDomainPolicy");
test("normalizes website domains", () => assert.equal(normalizeDomain("https://www.Example.com/jobs"),"example.com"));
test("allows exact and subdomains", () => { assert.equal(isAllowedCompanyEmail("hr@careers.example.com",["example.com"]),true); assert.equal(isAllowedCompanyEmail("hr@example.org",["example.com"]),false); });
test("rejects malformed email addresses", () => assert.equal(isAllowedCompanyEmail("not-an-email",["example.com"]),false));
test("does not accept suffix lookalike domains", () => assert.equal(isAllowedCompanyEmail("hr@notexample.com",["example.com"]),false));
test("filters a list of company contacts", () => assert.deepEqual(filterAllowedCompanyEmails(["a@example.com","b@other.com"],["example.com"]),["a@example.com"]));
