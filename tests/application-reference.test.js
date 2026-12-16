const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createApplicationReference, isApplicationReference } = require("../src/services/applicationReference");
test("creates a dated reference with a fixed random suffix", () => {
  const ref=createApplicationReference({date:new Date("2027-01-02T00:00:00Z"),randomBytes:()=>Buffer.from("0102030405","hex")});
  assert.equal(ref,"SB-20270102-0102030405");
  assert.equal(isApplicationReference(ref),true);
});
test("rejects malformed references", () => assert.equal(isApplicationReference("SB-invalid"),false));
test("rejects invalid dates and malformed random providers", () => {
  assert.throws(() => createApplicationReference({date:"invalid"}),TypeError);
  assert.throws(() => createApplicationReference({randomBytes:()=>Buffer.from("01","hex")}),TypeError);
});
