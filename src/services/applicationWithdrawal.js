const NON_WITHDRAWABLE = new Set(["rejected", "withdrawn", "offer-accepted", "joined"]);
function evaluateWithdrawal(application = {}) {
  const status = String(application.status || "").trim().toLowerCase();
  const deadline = application.withdrawalDeadline ? Date.parse(application.withdrawalDeadline) : Infinity;
  const now = application.now ? Date.parse(application.now) : Date.now();
  const reasons = [];
  if (!status) reasons.push("STATUS_MISSING");
  if (NON_WITHDRAWABLE.has(status)) reasons.push("STATUS_FINAL");
  if (Number.isFinite(deadline) && Number.isFinite(now) && now > deadline) reasons.push("WITHDRAWAL_DEADLINE_PASSED");
  return { allowed: reasons.length === 0, reasons, status,
    deadline: Number.isFinite(deadline) ? new Date(deadline).toISOString() : null };
}
function withdrawApplication(application = {}, input = {}) {
  const decision = evaluateWithdrawal({ ...application, now: input.now });
  if (!decision.allowed) return { ...decision, application: { ...application } };
  const reason = String(input.reason || "").trim();
  if (!reason) throw new Error("withdrawal reason is required");
  if (reason.length > 500) throw new Error("withdrawal reason must be 500 characters or fewer");
  return { ...decision, application: { ...application, status: "withdrawn",
    withdrawalReason: reason, withdrawnAt: new Date(input.now || Date.now()).toISOString() } };
}
module.exports = { NON_WITHDRAWABLE, evaluateWithdrawal, withdrawApplication };
