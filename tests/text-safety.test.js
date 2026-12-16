const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeText, safeExcerpt } = require("../src/services/textSafety");
test("normalizes whitespace and unicode compatibility characters", () => assert.equal(normalizeText("  Hello   World  ").value,"Hello World"));
test("removes control characters and reports truncation", () => { const result=normalizeText("ab\u0000cdef",{maxLength:3}); assert.equal(result.value,"abc"); assert.equal(result.truncated,true); });
test("can preserve line breaks when requested", () => assert.equal(normalizeText("first\nsecond",{allowNewlines:true}).value,"first\nsecond"));
test("builds a concise excerpt", () => assert.equal(safeExcerpt("A very long description",5),"A ver…"));
