const STATUS_VALUES = ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"];
function normalizeStatus(value) {
  const status = String(value || "").trim().toLowerCase();
  return STATUS_VALUES.find(item => item.toLowerCase() === status) || "Applied";
}
function percentage(part, whole) {
  return whole ? Math.round(part / whole * 10000) / 100 : 0;
}
function groupBy(records, keySelector) {
  const groups = new Map();
  for (const record of records) {
    const key = keySelector(record) || "Unknown";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return groups;
}
function calculatePlacementStatistics(records = [], opportunities = []) {
  const safeRecords = Array.isArray(records) ? records : [];
  const safeOpportunities = Array.isArray(opportunities) ? opportunities : [];
  const statuses = Object.fromEntries(STATUS_VALUES.map(status => [status, 0]));
  for (const record of safeRecords) statuses[normalizeStatus(record.status)] += 1;
  const total = safeRecords.length;
  const selected = statuses.Selected, rejected = statuses.Rejected;
  const pending = total - selected - rejected;
  const byMonth = [...groupBy(safeRecords, row => String(row.applied_at || "").slice(0, 7)).entries()]
    .filter(([month]) => /^\d{4}-\d{2}$/.test(month))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, rows]) => ({ month, applications: rows.length }));
  const byCompany = [...groupBy(safeRecords, row => row.company).entries()]
    .map(([company, rows]) => ({ company, applications: rows.length,
      selected: rows.filter(row => normalizeStatus(row.status) === "Selected").length,
      selectionRate: percentage(rows.filter(row => normalizeStatus(row.status) === "Selected").length, rows.length) }))
    .sort((a, b) => b.applications - a.applications || String(a.company).localeCompare(String(b.company)));
  const byOpportunity = [...groupBy(safeRecords, row => String(row.opportunity_id || row.title || "Unknown")).entries()]
    .map(([, rows]) => ({ opportunityId: rows[0].opportunity_id ?? null,
      title: rows[0].title || "Untitled opportunity", company: rows[0].company || "Unknown",
      type: rows[0].type || "Unknown", applications: rows.length,
      selected: rows.filter(row => normalizeStatus(row.status) === "Selected").length }))
    .sort((a, b) => b.applications - a.applications).slice(0, 10);
  return { totalApplications: total, totalOpportunities: safeOpportunities.length,
    totalStudents: new Set(safeRecords.map(row => row.user_id).filter(Boolean)).size,
    selected, rejected, pending, selectionRate: percentage(selected, total),
    rejectionRate: percentage(rejected, total), statuses, byMonth, byCompany, topOpportunities: byOpportunity };
}
module.exports = { calculatePlacementStatistics, normalizeStatus, percentage, groupBy };
