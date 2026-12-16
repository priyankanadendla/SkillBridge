const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateApplicationNote } = require("../src/services/applicationNotes");
test("trims valid application notes", () => assert.equal(validateApplicationNote("  Interested  ").value,"Interested"));
test("rejects empty and oversized notes", () => { assert.ok(validateApplicationNote(" ").errors.includes("NOTE_REQUIRED")); assert.ok(validateApplicationNote("x".repeat(20),{maxLength:10}).errors.includes("NOTE_TOO_LONG")); });
test("reports truncation and can reject line breaks", () => { assert.equal(validateApplicationNote("a\nb",{allowNewlines:false}).valid,false); assert.equal(validateApplicationNote("long",{maxLength:2}).truncated,true); });
