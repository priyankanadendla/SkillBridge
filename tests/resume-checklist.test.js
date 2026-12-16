const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateResume } = require("../src/services/resumeChecklist");
test("identifies missing resume sections", () => { const result=evaluateResume({contact:"a@b.com",skills:["JS"]}); assert.equal(result.completed,2); assert.equal(result.ready,false); });
test("accepts a complete resume profile", () => assert.equal(evaluateResume({contact:"x",summary:"x",education:["x"],skills:["x"],projects:["x"],experience:["x"]}).score,100));
test("treats whitespace as empty", () => assert.equal(evaluateResume({summary:"   "}).checks.find(x=>x.key==="summary").complete,false));
test("returns the next section to complete", () => assert.equal(evaluateResume({contact:"a"}).nextAction,"summary"));
