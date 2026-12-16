const OUTCOMES = Object.freeze(["selected", "rejected", "withdrawn", "on-hold", "in-progress", "no-response"]);
const FINAL_OUTCOMES = new Set(["selected", "rejected", "withdrawn"]);
function classifyOutcome(status, updatedAt, now = new Date()) {
  const normalized = String(status || "").trim().toLowerCase();
  if (!OUTCOMES.includes(normalized)) throw new RangeError("Unsupported application outcome");
  let ageDays = null;
  if (updatedAt) {
    const updated = new Date(updatedAt), current = new Date(now);
    if (!Number.isFinite(updated.getTime()) || !Number.isFinite(current.getTime())) throw new RangeError("Invalid outcome timestamp");
    ageDays = Math.max(0, Math.floor((current - updated) / 86400000));
  }
  const needsFollowUp = normalized === "on-hold" ||
    (normalized === "no-response" && ageDays !== null && ageDays >= 7);
  return { outcome: normalized, isFinal: FINAL_OUTCOMES.has(normalized), ageDays, needsFollowUp,
    category: FINAL_OUTCOMES.has(normalized) ? "closed" : needsFollowUp ? "follow_up" : "active" };
}
module.exports = { OUTCOMES, FINAL_OUTCOMES, classifyOutcome };
