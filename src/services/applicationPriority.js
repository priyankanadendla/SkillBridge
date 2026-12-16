function scoreApplication(application = {}) {
  const fit = Number(application.matchPercent ?? 0);
  const days = Number(application.daysUntilDeadline ?? Infinity);
  if (!Number.isFinite(fit) || fit < 0 || fit > 100) {
    throw new RangeError("matchPercent must be between 0 and 100");
  }
  if (Number.isNaN(days)) throw new RangeError("daysUntilDeadline must be numeric");
  const urgency = days <= 2 ? 40 : days <= 7 ? 25 : days <= 14 ? 10 : 0;
  const fitPoints = Math.round(fit * 0.6);
  const score = Math.min(100, fitPoints + urgency);
  return { score, priority: score >= 75 ? "high" : score >= 45 ? "medium" : "low",
    urgencyPoints: urgency, fitPoints };
}
function rankApplications(items = [], options = {}) {
  if (!Array.isArray(items)) throw new TypeError("applications must be an array");
  const allowed = options.priorities ? new Set(options.priorities) : null;
  return items.map((item, index) => ({ item, index, result: scoreApplication(item) }))
    .filter(entry => !allowed || allowed.has(entry.result.priority))
    .sort((a, b) => b.result.score - a.result.score || a.index - b.index)
    .map(({ item, result }) => ({ item, ...result }));
}
module.exports = { scoreApplication, rankApplications };
