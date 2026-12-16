const DECISIONS = Object.freeze(["accept", "decline", "negotiate", "request-time"]);
function evaluateOfferDecision(offer = {}, preferences = {}) {
  const salary = Number(offer.fixedPay || 0);
  const target = Number(preferences.minimumFixedPay || 0);
  const deadline = offer.responseDeadline ? Date.parse(offer.responseDeadline) : Infinity;
  const now = preferences.now ? Date.parse(preferences.now) : Date.now();
  const reasons = [];
  if (!Number.isFinite(salary) || salary < 0) reasons.push("INVALID_SALARY");
  if (target > 0 && salary < target) reasons.push("BELOW_TARGET_PAY");
  if (Number.isFinite(deadline) && Number.isFinite(now) && now > deadline) reasons.push("RESPONSE_DEADLINE_PASSED");
  const preferredLocation = String(preferences.location || "").toLowerCase();
  const locationMatch = !preferredLocation || String(offer.location || "").toLowerCase().includes(preferredLocation);
  if (!locationMatch) reasons.push("LOCATION_MISMATCH");
  const suggestedDecision = reasons.includes("RESPONSE_DEADLINE_PASSED") ? "request-time" :
    reasons.includes("BELOW_TARGET_PAY") ? "negotiate" : "accept";
  return { eligibleToRespond: !reasons.includes("INVALID_SALARY"), reasons, locationMatch, suggestedDecision };
}
function validateDecision(value) {
  const decision = String(value || "").toLowerCase();
  if (!DECISIONS.includes(decision)) throw new Error("Unsupported offer decision.");
  return decision;
}
module.exports = { DECISIONS, evaluateOfferDecision, validateDecision };
