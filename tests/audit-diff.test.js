const { test } = require("node:test");
const assert = require("node:assert/strict");
const { diffApplication, buildAuditRecord, hasSensitiveChange } = require("../src/services/auditDiff");
test("records only changed fields", () => assert.deepEqual(diffApplication({ status: "Applied", cover_note: "a" }, { status: "Selected", cover_note: "a" }), [{ field: "status", oldValue: "Applied", newValue: "Selected" }]));
test("builds typed audit metadata", () => assert.equal(buildAuditRecord({ entityId: 4, actorId: 2, action: "update" }).entityType, "application"));
test("validates audit identity and timestamps", () => {
  assert.throws(() => buildAuditRecord({ entityId: 0, actorId: 2, action: "update" }), /entityId/);
  assert.throws(() => buildAuditRecord({ entityId: 4, actorId: 2, action: "update", at: "bad" }), /timestamp/);
});
test("detects sensitive field changes", () => assert.equal(hasSensitiveChange([{ field: "password_hash" }]), true));
