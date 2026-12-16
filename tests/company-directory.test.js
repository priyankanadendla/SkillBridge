const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeCompany, findCompanyByDomain } = require("../src/services/companyDirectory");
test("normalizes company name and domain", () => {
  const result = normalizeCompany({ name: " Acme   Labs ", website: "https://www.acme.test/careers" });
  assert.equal(result.company.name, "Acme Labs");
  assert.equal(result.company.domain, "acme.test");
});
test("rejects malformed websites and invalid names", () => {
  assert.equal(normalizeCompany({ name: "Acme", website: "http://[bad" }).valid, false);
  assert.equal(normalizeCompany({ name: "A" }).error, "INVALID_NAME");
});
test("normalizes optional company metadata and tags", () => {
  const result = normalizeCompany({ name: "Acme", tags: ["Product", "Product", "Hiring"] });
  assert.deepEqual(result.company.tags, ["Product", "Hiring"]);
});
test("looks up companies by normalized domain", () => assert.equal(findCompanyByDomain([{ domain: "acme.test" }], "www.acme.test").domain, "acme.test"));
