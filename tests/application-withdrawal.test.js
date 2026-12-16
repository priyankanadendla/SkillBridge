const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateWithdrawal, withdrawApplication } = require("../src/services/applicationWithdrawal");
test("allows active application withdrawal", () => assert.equal(evaluateWithdrawal({ status: "applied", now: "2026-01-01" }).allowed, true));
test("blocks final statuses", () => assert.equal(evaluateWithdrawal({ status: "offer-accepted", now: "2026-01-01" }).allowed, false));
test("blocks withdrawal after the deadline", () => assert.equal(evaluateWithdrawal({ status: "applied", withdrawalDeadline: "2025-01-01", now: "2026-01-01" }).reasons[0], "WITHDRAWAL_DEADLINE_PASSED"));
test("withdraws an eligible application with an audit reason", () => {
  const result = withdrawApplication({ id: 7, status: "applied" }, { reason: "Accepted another offer", now: "2026-01-01" });
  assert.equal(result.application.status, "withdrawn");
  assert.equal(result.application.withdrawalReason, "Accepted another offer");
});
test("requires a reason for a withdrawal", () => assert.throws(() => withdrawApplication({ status: "applied" }, {}), /reason is required/));
