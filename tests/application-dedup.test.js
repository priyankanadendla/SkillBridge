const { test } = require("node:test");
const assert = require("node:assert/strict");
const { duplicateApplicationKey, findDuplicateApplication, findDuplicates } = require("../src/services/applicationDedup");
test("builds stable student-opportunity keys", () => assert.equal(duplicateApplicationKey("4", "9"), "4:9"));
test("finds duplicate applications by both IDs", () => assert.equal(findDuplicateApplication([{ student_id: 4, opportunity_id: 9, id: 12 }], 4, 9).id, 12));
test("rejects invalid identifiers and non-array inputs", () => {
  assert.throws(() => duplicateApplicationKey(0, 9), /positive integers/);
  assert.throws(() => findDuplicateApplication({}, 4, 9), /array/);
});
test("reports repeated application pairs without removing source rows", () => {
  const rows = [{ student_id: 4, opportunity_id: 9 }, { student_id: 4, opportunity_id: 9 }];
  assert.equal(findDuplicates(rows).length, 1);
  assert.equal(rows.length, 2);
});
