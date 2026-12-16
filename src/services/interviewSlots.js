function parseSlot(start, end) {
  const a = new Date(start), b = new Date(end);
  if (!Number.isFinite(a.getTime()) || !Number.isFinite(b.getTime()) || b <= a) return null;
  return { start: a, end: b, durationMinutes: (b - a) / 60000 };
}
function overlaps(a, b) {
  const x = parseSlot(a.start, a.end), y = parseSlot(b.start, b.end);
  if (!x || !y) throw new Error("Interview slots must have valid increasing timestamps.");
  return x.start < y.end && y.start < x.end;
}
function validateSlot(slot, { now = new Date(), maxDays = 180, minimumMinutes = 15, maximumMinutes = 240 } = {}) {
  const parsed = parseSlot(slot.start, slot.end);
  if (!parsed) return { valid: false, reason: "INVALID_RANGE" };
  const current = new Date(now);
  if (!Number.isFinite(current.getTime())) return { valid: false, reason: "INVALID_NOW" };
  if (parsed.start < current) return { valid: false, reason: "PAST_START" };
  if (parsed.durationMinutes < minimumMinutes || parsed.durationMinutes > maximumMinutes) return { valid: false, reason: "INVALID_DURATION" };
  if (parsed.start - current > maxDays * 86400000) return { valid: false, reason: "TOO_FAR_AHEAD" };
  return { valid: true, reason: null, durationMinutes: parsed.durationMinutes };
}
function findSlotConflicts(candidate, existing = []) {
  return existing.filter(item => overlaps(candidate, item));
}
module.exports = { parseSlot, overlaps, validateSlot, findSlotConflicts };
