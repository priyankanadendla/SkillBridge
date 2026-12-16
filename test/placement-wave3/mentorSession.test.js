const { test } = require("node:test");
const assert = require("node:assert/strict");
const { build, completeAction } = require("../../src/services/placement-wave3/mentorSession");
test("creates a normalized mentor session", () => {
  const session = build({ mentorId: "m1", studentId: "s1", heldAt: "2030-01-01", summary: "CV review" });
  assert.equal(session.completed, false);
  assert.equal(session.mentorId, "m1");
});
test("requires valid participants, date and summary", () => {
  assert.throws(() => build({ mentorId: "m", studentId: "s", heldAt: "2030-01-01" }), /summary/);
  assert.throws(() => build({ mentorId: "m", studentId: "s", heldAt: "bad", summary: "Review" }), /valid heldAt/);
});
test("deduplicates action items and completes a session when all are done", () => {
  const session = build({ mentorId: "m", studentId: "s", heldAt: "2030-01-01", summary: "Review", actionItems: [" Update CV ", "Update CV", "Practice"] });
  assert.equal(session.actionItems.length, 2);
  const next = completeAction(completeAction(session, 1), 2);
  assert.equal(next.completed, true);
  assert.equal(session.completed, false);
});
test("rejects unknown action identifiers", () => {
  const session = build({ mentorId: "m", studentId: "s", heldAt: "2030-01-01", summary: "Review" });
  assert.throws(() => completeAction(session, 99), /not found/);
});
