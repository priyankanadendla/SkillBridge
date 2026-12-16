const TRANSITIONS = Object.freeze({
  Applied: ["Under Review", "Rejected"],
  "Under Review": ["Shortlisted", "Rejected"],
  Shortlisted: ["Selected", "Rejected"],
  Selected: [],
  Rejected: []
});
function canTransition(from, to) {
  return Boolean(TRANSITIONS[from] && TRANSITIONS[from].includes(to));
}
function transitionResult(from, to) {
  if (from === to) return { allowed: true, unchanged: true, error: null, from, to };
  const allowed = canTransition(from, to);
  return { allowed, unchanged: false, error: allowed ? null : "Cannot move application from " + from + " to " + to + ".", from, to };
}
function availableTransitions(status) {
  return [...(TRANSITIONS[status] || [])];
}
function assertTransition(from, to) {
  const result = transitionResult(from, to);
  if (!result.allowed) throw new Error(result.error);
  return result;
}
module.exports = { TRANSITIONS, canTransition, transitionResult, availableTransitions, assertTransition };
