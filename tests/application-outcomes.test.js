const { test } = require("node:test");
const assert = require("node:assert/strict");
const { classifyOutcome } = require("../src/services/applicationOutcomes");
test("marks selected outcomes final", () => assert.equal(classifyOutcome("selected").isFinal,true));
test("flags old no-response applications", () => assert.equal(classifyOutcome("no-response","2026-01-01","2026-01-10").needsFollowUp,true));
test("rejects unknown outcomes", () => assert.throws(() => classifyOutcome("maybe"),RangeError));
test("rejects invalid outcome timestamps", () => assert.throws(() => classifyOutcome("on-hold","bad","2026-01-10"),/timestamp/));
