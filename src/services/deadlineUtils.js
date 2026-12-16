function parseDate(value) {
  const text = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(text + "T00:00:00Z");
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text ? null : date;
}
function utcDay(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}
function deadlineStatus(value, now = new Date()) {
  const date = parseDate(value);
  const today = utcDay(now);
  if (!date || !today) return { valid: false, expired: null, daysRemaining: null, urgency: "unknown" };
  const days = Math.ceil((date.getTime() - today.getTime()) / 86400000);
  return { valid: true, expired: days < 0, daysRemaining: days,
    urgency: days < 0 ? "expired" : days <= 2 ? "critical" : days <= 7 ? "soon" : "upcoming" };
}
function sortByDeadline(items = [], field = "deadline") {
  return [...items].sort((a, b) => {
    const left = parseDate(a[field]), right = parseDate(b[field]);
    if (!left && !right) return 0;
    if (!left) return 1;
    if (!right) return -1;
    return left - right;
  });
}
module.exports = { parseDate, deadlineStatus, utcDay, sortByDeadline };
