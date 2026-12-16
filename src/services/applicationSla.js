function evaluateApplicationSla(application, now = new Date(), targetHours = 72) {
  if (!application || !application.createdAt) throw new TypeError("Application creation date is required");
  const created = Date.parse(application.createdAt);
  const current = new Date(now).getTime();
  if (!Number.isFinite(created) || !Number.isFinite(current) ||
      !Number.isFinite(targetHours) || targetHours < 0) throw new RangeError("Invalid SLA input");
  const elapsed = Math.max(0, (current - created) / 3600000);
  const resolved = Boolean(application.reviewedAt);
  const remaining = resolved ? 0 : Math.max(0, targetHours - elapsed);
  const percentageElapsed = targetHours ? Math.min(100, Math.round(elapsed / targetHours * 100)) : 100;
  return {
    elapsedHours: Math.round(elapsed * 100) / 100,
    targetHours,
    resolved,
    overdue: !resolved && elapsed > targetHours,
    remainingHours: Math.round(remaining * 100) / 100,
    percentageElapsed,
    status: resolved ? "resolved" : elapsed > targetHours ? "overdue" : "within_sla"
  };
}
function summarizeSla(applications = [], now = new Date(), targetHours = 72) {
  const results = applications.map(item => ({ id: item.id, ...evaluateApplicationSla(item, now, targetHours) }));
  return { total: results.length, resolved: results.filter(item => item.resolved).length,
    overdue: results.filter(item => item.overdue).length,
    withinSla: results.filter(item => item.status === "within_sla").length, applications: results };
}
module.exports = { evaluateApplicationSla, summarizeSla };
