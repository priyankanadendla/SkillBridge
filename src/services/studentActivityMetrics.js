function validDate(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}
function calculateActivityMetrics(events = [], now = new Date()) {
  if (!Array.isArray(events)) throw new TypeError("Activity events must be an array.");
  const current = validDate(now);
  if (!current) throw new Error("A valid current date is required.");
  const valid = events.map(event => ({ ...event, date: validDate(event.at) })).filter(event => event.date);
  const uniqueDays = [...new Set(valid.map(event => event.date.toISOString().slice(0, 10)))].sort();
  const lastActive = uniqueDays.at(-1) || null;
  const daysInactive = lastActive ? Math.max(0, Math.floor((current - new Date(lastActive + "T00:00:00Z")) / 86400000)) : null;
  let streak = 0, cursor = new Date(current.toISOString().slice(0, 10) + "T00:00:00Z");
  const daySet = new Set(uniqueDays);
  while (daySet.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  const byType = valid.reduce((counts, event) => {
    const type = String(event.type || "other");
    counts[type] = (counts[type] || 0) + 1;
    return counts;
  }, {});
  return { totalEvents: valid.length, activeDays: uniqueDays.length, lastActive,
    daysInactive, currentStreak: streak, byType };
}
module.exports = { calculateActivityMetrics, validDate };
