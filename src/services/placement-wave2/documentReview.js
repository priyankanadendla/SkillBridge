const DOCUMENT_TYPES = Object.freeze(["resume", "transcript", "identity", "certificate", "offer_letter", "other"]);
const DECISIONS = Object.freeze(["approved", "rejected", "needs_changes"]);
function review({ type, decision, reviewer, reason = "", documentId } = {}) {
  const normalizedType = String(type ?? "").trim().toLowerCase();
  const normalizedReviewer = String(reviewer ?? "").trim();
  const normalizedReason = String(reason ?? "").trim();
  if (!normalizedType || !normalizedReviewer) throw new Error("type and reviewer required");
  if (!DOCUMENT_TYPES.includes(normalizedType)) throw new Error("unsupported document type");
  if (!DECISIONS.includes(decision)) throw new Error("invalid decision");
  if (decision === "rejected" && !normalizedReason) throw new Error("rejection reason required");
  if (normalizedReason.length > 1000) throw new Error("review reason is too long");
  return {
    documentId: documentId == null ? null : String(documentId),
    type: normalizedType,
    decision,
    reviewer: normalizedReviewer,
    reason: normalizedReason,
    reviewedAt: new Date().toISOString()
  };
}
function applyReviewHistory(history = [], entry) {
  if (!Array.isArray(history)) throw new TypeError("review history must be an array");
  if (!entry || !DECISIONS.includes(entry.decision)) throw new Error("valid review entry required");
  return [...history, { ...entry, sequence: history.length + 1 }];
}
function latestDecision(history = []) {
  return history.length ? history[history.length - 1] : null;
}
module.exports = { DOCUMENT_TYPES, DECISIONS, review, applyReviewHistory, latestDecision };
