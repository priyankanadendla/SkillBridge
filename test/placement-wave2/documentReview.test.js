const { test } = require("node:test");
const assert = require("node:assert/strict");
const { review, applyReviewHistory, latestDecision } = require("../../src/services/placement-wave2/documentReview");
test("records an approved document review", () => {
  const result = review({ type: "resume", decision: "approved", reviewer: "admin", documentId: "d1" });
  assert.equal(result.decision, "approved");
  assert.equal(result.documentId, "d1");
});
test("requires a reason when rejecting a document", () => {
  assert.throws(() => review({ type: "identity", decision: "rejected", reviewer: "admin" }), /reason required/);
});
test("validates document types, decisions and field lengths", () => {
  assert.throws(() => review({ type: "unknown", decision: "approved", reviewer: "admin" }), /unsupported/);
  assert.throws(() => review({ type: "resume", decision: "pending", reviewer: "admin" }), /invalid decision/);
  assert.throws(() => review({ type: "resume", decision: "approved", reviewer: "admin", reason: "x".repeat(1001) }), /too long/);
});
test("appends review history and returns the latest decision", () => {
  const approved = review({ type: "resume", decision: "approved", reviewer: "admin" });
  const changed = review({ type: "resume", decision: "needs_changes", reviewer: "admin" });
  const history = applyReviewHistory(applyReviewHistory([], approved), changed);
  assert.equal(history[1].sequence, 2);
  assert.equal(latestDecision(history).decision, "needs_changes");
  assert.equal(latestDecision([]), null);
});
