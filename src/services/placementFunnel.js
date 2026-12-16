const STAGES = Object.freeze(["Applied", "Under Review", "Shortlisted", "Selected", "Rejected"]);
function percentage(value, total) {
  return total ? Math.round(value / total * 10000) / 100 : 0;
}
function buildPlacementFunnel(applications = []) {
  if (!Array.isArray(applications)) throw new TypeError("applications must be an array");
  const counts = Object.fromEntries(STAGES.map(stage => [stage, 0]));
  for (const application of applications) {
    if (Object.hasOwn(counts, application.status)) counts[application.status] += 1;
  }
  const total = applications.length;
  const active = counts.Applied + counts["Under Review"] + counts.Shortlisted;
  const decided = counts.Selected + counts.Rejected;
  const stages = [
    { name: "Applied", count: total, conversionPercent: 100 },
    { name: "Under Review", count: counts["Under Review"] + counts.Shortlisted + counts.Selected + counts.Rejected, conversionPercent: percentage(counts["Under Review"] + counts.Shortlisted + counts.Selected + counts.Rejected, total) },
    { name: "Shortlisted", count: counts.Shortlisted + counts.Selected, conversionPercent: percentage(counts.Shortlisted + counts.Selected, total) },
    { name: "Selected", count: counts.Selected, conversionPercent: percentage(counts.Selected, total) }
  ];
  return { total, counts, active, decided, selectedRate: percentage(counts.Selected, total),
    rejectionRate: percentage(counts.Rejected, total), decisionRate: percentage(decided, total),
    dropOff: total ? Math.max(0, total - counts.Selected) : 0, stages };
}
function compareFunnelPeriods(current = [], previous = []) {
  const now = buildPlacementFunnel(current);
  const before = buildPlacementFunnel(previous);
  return { current: now, previous: before,
    selectedRateChange: Math.round((now.selectedRate - before.selectedRate) * 100) / 100,
    applicationVolumeChange: now.total - before.total };
}
module.exports = { STAGES, buildPlacementFunnel, compareFunnelPeriods, percentage };
