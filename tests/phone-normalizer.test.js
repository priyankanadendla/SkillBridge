const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizePhone, maskPhone } = require("../src/services/phoneNormalizer");
test("normalizes punctuation in international numbers", () => assert.deepEqual(normalizePhone("+91 98765-43210"),{valid:true,phone:"+919876543210"}));
test("rejects short and invalid numbers", () => assert.equal(normalizePhone("12345").valid,false));
test("supports a configured default country code", () => assert.equal(normalizePhone("9876543210",{defaultCountryCode:"91"}).phone,"+919876543210"));
test("masks valid phone numbers", () => assert.ok(maskPhone("+919876543210").includes("*")));
