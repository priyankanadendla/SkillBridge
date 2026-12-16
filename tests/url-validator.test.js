const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateExternalUrl, isPrivateHost } = require("../src/services/urlValidator");
test("accepts HTTPS opportunity links", () => assert.equal(validateExternalUrl("https://jobs.example.com/apply").valid,true));
test("rejects unsafe protocols and embedded credentials", () => { assert.equal(validateExternalUrl("javascript:alert(1)").valid,false); assert.equal(validateExternalUrl("https://user:pass@example.com").reason,"CREDENTIALS_NOT_ALLOWED"); });
test("blocks local and private network hosts", () => { assert.equal(isPrivateHost("127.0.0.1"),true); assert.equal(validateExternalUrl("https://localhost").reason,"INVALID_HOST"); });
test("allows explicitly configured HTTP protocols", () => assert.equal(validateExternalUrl("http://jobs.example.com",{protocols:["http:"]}).valid,true));
