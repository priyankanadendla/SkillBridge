function monthKey(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toISOString().slice(0, 7);
}
function buildMonthlyApplicationTrend(applications = []) {
  if (!Array.isArray(applications)) throw new TypeError("applications must be an array");
  const buckets = new Map();
  for (const application of applications) {
    const key = monthKey(application.applied_at || application.created_at);
    if (!key) continue;
    const current = buckets.get(key) || { month: key, total: 0, selected: 0, rejected: 0 };
    current.total += 1;
    if (application.status === "Selected") current.selected += 1;
    if (application.status === "Rejected") current.rejected += 1;
    buckets.set(key, current);
  }
  const months = [...buckets.values()].sort((a, b) => a.month.localeCompare(b.month));
  return months.map((item, index) => ({
    ...item,
    selectedRate: item.total ? Math.round(item.selected / item.total * 10000) / 100 : 0,
    previousMonthChange: index ? item.total - months[index - 1].total : null
  }));
}
function summarizeTrend(months = []) {
  const rows = Array.isArray(months) ? months : [];
  const total = rows.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const selected = rows.reduce((sum, item) => sum + Number(item.selected || 0), 0);
  return { months: rows.length, totalApplications: total, selected,
    averagePerMonth: rows.length ? Math.round(total / rows.length * 100) / 100 : 0,
    overallSelectionRate: total ? Math.round(selected / total * 10000) / 100 : 0 };
}
module.exports = { monthKey, buildMonthlyApplicationTrend, summarizeTrend };
