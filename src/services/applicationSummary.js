const STATUSES = Object.freeze(["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"]);
function summarizeApplications(rows = []) {
  if (!Array.isArray(rows)) throw new TypeError("application rows must be an array");
  const counts = Object.fromEntries(STATUSES.map(status => [status, 0]));
  const unknownStatuses = {};
  for (const row of rows) {
    if (Object.hasOwn(counts, row.status)) counts[row.status] += 1;
    else {
      const status = String(row.status || "Unknown");
      unknownStatuses[status] = (unknownStatuses[status] || 0) + 1;
    }
  }
  const total = rows.length;
  const decisions = counts.Selected + counts.Rejected;
  return { total, counts, unknownStatuses,
    selectedRate: total ? Math.round(counts.Selected / total * 100) : 0,
    decisionRate: total ? Math.round(decisions / total * 100) : 0,
    pending: counts.Applied + counts["Under Review"] + counts.Shortlisted };
}
function groupApplicationsByStatus(rows = []) {
  return rows.reduce((groups, row) => {
    const key = STATUSES.includes(row.status) ? row.status : "Other";
    (groups[key] ||= []).push(row);
    return groups;
  }, {});
}
module.exports = { summarizeApplications, groupApplicationsByStatus, STATUSES };
