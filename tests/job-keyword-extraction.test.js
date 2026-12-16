const { test } = require("node:test");
const assert = require("node:assert/strict");
const { extractSkillKeywords, countSkillMentions } = require("../src/services/jobKeywordExtraction");
test("finds catalog skills without duplicates", () => assert.deepEqual(extractSkillKeywords("Build APIs with Node.js and SQL",["Node.js","SQL","Java"]),["node.js","sql"]));
test("does not match partial words", () => assert.deepEqual(extractSkillKeywords("JavaScript role",["Java"]),[]));
test("handles empty descriptions", () => assert.deepEqual(extractSkillKeywords("",["Java"]),[]));
test("counts repeated skill mentions", () => assert.equal(countSkillMentions("Java and JavaScript. Java.",["Java"]).Java,2));
test("escapes special characters in skills", () => assert.deepEqual(extractSkillKeywords("C++ developer",["C++"]),["c++"]));
