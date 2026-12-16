const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateResume } = require("../src/services/resumeMetadata");
test("accepts a bounded PDF", () => assert.equal(validateResume({name:"resume.pdf",mimeType:"application/pdf",size:1024}).valid,true));
test("rejects executable and oversized files", () => { const result=validateResume({name:"resume.exe",mimeType:"application/pdf",size:9000000}); assert.ok(result.errors.includes("UNSUPPORTED_EXTENSION")); assert.ok(result.errors.includes("INVALID_SIZE")); });
test("rejects a mismatched MIME type", () => assert.ok(validateResume({name:"resume.pdf",mimeType:"text/plain",size:100}).errors.includes("UNSUPPORTED_MIME")));
test("returns safe file metadata", () => assert.equal(validateResume({name:"cv.docx",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",size:10}).extension,".docx"));
