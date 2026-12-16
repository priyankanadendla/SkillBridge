const { test } = require("node:test");
const assert = require("node:assert/strict");
const { canTransition, transitionResult, availableTransitions, assertTransition } = require("../src/services/statusWorkflow");
test("allows forward workflow transitions", () => { assert.equal(canTransition("Applied","Under Review"),true); assert.equal(canTransition("Shortlisted","Selected"),true); });
test("blocks terminal and backward transitions", () => { assert.equal(canTransition("Selected","Applied"),false); assert.equal(canTransition("Rejected","Selected"),false); });
test("treats same status as idempotent", () => assert.equal(transitionResult("Applied","Applied").unchanged,true));
test("lists only valid next statuses", () => assert.deepEqual(availableTransitions("Under Review"),["Shortlisted","Rejected"]));
test("throws for invalid transitions", () => assert.throws(() => assertTransition("Rejected","Selected"),/Cannot move/));
