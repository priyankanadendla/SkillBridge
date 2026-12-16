const { test } = require("node:test");
const assert = require("node:assert/strict");
const { checkStudentDocuments } = require("../src/services/studentDocumentCheck");
test("finds missing required documents", () => assert.deepEqual(checkStudentDocuments([{type:"resume",url:"/cv"}]).missing,["identity-proof","transcript"]));
test("marks a complete approved document set", () => assert.equal(checkStudentDocuments(["resume","identity-proof","transcript"].map(type=>({type,url:"/file",status:"approved"}))).complete,true));
test("does not count entries without a URL", () => assert.equal(checkStudentDocuments([{type:"resume"}]).completionPercent,0));
test("distinguishes submitted documents awaiting approval", () => assert.deepEqual(checkStudentDocuments([{type:"resume",url:"/cv"}]).pending,["resume"]));
test("supports an empty custom requirement list", () => assert.equal(checkStudentDocuments([],[]).completionPercent,100));
