function wilsonInterval(successes, total, z = 1.96) {
  if (!total) return { lower: 0, upper: 0 };
  const p = successes / total;
  const denominator = 1 + z * z / total;
  const center = (p + z * z / (2 * total)) / denominator;
  const margin = z * Math.sqrt((p * (1 - p) + z * z / (4 * total)) / total) / denominator;
  return { lower: Math.max(0, center - margin), upper: Math.min(1, center + margin) };
}
function forecastPlacements(history = [], expectedApplications = 0) {
  if (!Array.isArray(history)) throw new TypeError("Historical cohorts must be an array.");
  const rows = history.filter(item => Number.isFinite(Number(item.applications)) &&
    Number.isFinite(Number(item.selected)) && Number(item.applications) > 0 &&
    Number(item.selected) >= 0 && Number(item.selected) <= Number(item.applications));
  const applications = rows.reduce((sum, item) => sum + Number(item.applications), 0);
  const selected = rows.reduce((sum, item) => sum + Number(item.selected), 0);
  const rate = applications ? selected / applications : 0;
  const target = Number(expectedApplications);
  if (!Number.isFinite(target) || target < 0) throw new RangeError("Expected applications must be non-negative.");
  const interval = wilsonInterval(selected, applications);
  return { historicalCohorts: rows.length, historicalApplications: applications,
    historicalSelections: selected, selectionRate: Math.round(rate * 10000) / 100,
    expectedApplications: target, expectedSelections: Math.round(target * rate * 100) / 100,
    confidenceRange: { lower: Math.round(target * interval.lower * 100) / 100,
      upper: Math.round(target * interval.upper * 100) / 100 },
    confidence: applications >= 100 ? "higher" : applications >= 30 ? "moderate" : "limited" };
}
module.exports = { wilsonInterval, forecastPlacements };
