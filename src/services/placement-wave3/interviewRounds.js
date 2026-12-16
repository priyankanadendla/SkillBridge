const ROUND_TYPES = Object.freeze(["screening", "technical", "managerial", "hr", "final"]);
const ROUND_STATUSES = Object.freeze(["scheduled", "completed", "cancelled", "rescheduled"]);
function validDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new Error("valid interview date required");
  return date.toISOString();
}
function normalizeRound(round = {}) {
  const id = String(round.id ?? "").trim();
  if (!id) throw new Error("round id required");
  if (!ROUND_TYPES.includes(round.type)) throw new Error("unsupported interview round");
  const status = String(round.status || "scheduled");
  if (!ROUND_STATUSES.includes(status)) throw new Error("unsupported interview status");
  const date = validDate(round.date);
  const notes = String(round.notes || "").trim();
  if (notes.length > 1000) throw new Error("round notes must be 1000 characters or fewer");
  return { id, type: round.type, date, status, notes };
}
function addRound(rounds = [], round = {}) {
  if (!Array.isArray(rounds)) throw new TypeError("rounds must be an array");
  const normalized = normalizeRound(round);
  if (rounds.some(item => String(item.id) === normalized.id)) {
    throw new Error("duplicate round id");
  }
  return [...rounds, normalized].sort((a, b) => a.date.localeCompare(b.date));
}
function updateRound(rounds = [], id, changes = {}) {
  const target = rounds.find(item => String(item.id) === String(id));
  if (!target) throw new Error("interview round not found");
  const updated = normalizeRound({ ...target, ...changes, id: target.id });
  return rounds.map(item => item.id === target.id ? updated : item)
    .sort((a, b) => a.date.localeCompare(b.date));
}
function summarizeRounds(rounds = []) {
  return ROUND_STATUSES.reduce((summary, status) => {
    summary[status] = rounds.filter(item => item.status === status).length;
    return summary;
  }, { total: rounds.length });
}
module.exports = { ROUND_TYPES, ROUND_STATUSES, addRound, updateRound, summarizeRounds, normalizeRound };
