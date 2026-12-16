const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeEmail, maskEmail } = require("../src/services/emailNormalizer");
test("normalizes email case and whitespace", () => assert.deepEqual(normalizeEmail(" USER@Example.COM "),{valid:true,email:"user@example.com"}));
test("rejects malformed and oversized addresses", () => { assert.equal(normalizeEmail("not-an-email").valid,false); assert.equal(normalizeEmail("a".repeat(255)+"@x.com").valid,false); });
test("rejects invalid local-part dot placement", () => { assert.equal(normalizeEmail(".user@example.com").valid,false); assert.equal(normalizeEmail("user..name@example.com").valid,false); });
test("masks a valid email without exposing its full local part", () => assert.equal(maskEmail("priyanka@example.com"),"pr******@example.com"));
