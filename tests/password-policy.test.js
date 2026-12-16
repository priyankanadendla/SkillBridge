const { test } = require("node:test");
const assert = require("node:assert/strict");
const { checkPasswordPolicy } = require("../src/services/passwordPolicy");
test("accepts passwords meeting policy", () => assert.equal(checkPasswordPolicy("StrongPass123").valid,true));
test("reports missing requirements without returning password", () => { const result=checkPasswordPolicy("weak"); assert.ok(result.errors.includes("UPPERCASE_REQUIRED")); assert.equal("password" in result,false); });
test("supports configurable symbol requirements", () => assert.ok(checkPasswordPolicy("StrongPass123",{requireSymbol:true}).errors.includes("SYMBOL_REQUIRED")));
test("rejects common passwords when configured", () => assert.ok(checkPasswordPolicy("Password123",{disallowCommon:true}).errors.includes("COMMON_PASSWORD")));
test("returns a strength label", () => assert.equal(checkPasswordPolicy("StrongPass123").strength,"strong"));
