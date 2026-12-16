const CHECKS = Object.freeze(["contact", "summary", "education", "skills", "projects", "experience"]);
function hasSection(value) {
  if (Array.isArray(value)) return value.some(item => String(item ?? "").trim().length > 0);
  return typeof value === "string" && value.trim().length > 0;
}
function evaluateResume(profile = {}) {
  const checks = CHECKS.map(key => ({ key, complete: hasSection(profile[key]) }));
  const completed = checks.filter(item => item.complete).length;
  const missing = checks.filter(item => !item.complete).map(item => item.key);
  return { checks, completed, missing, total: CHECKS.length,
    score: Math.round(completed / CHECKS.length * 100), ready: completed === CHECKS.length,
    nextAction: missing[0] || null };
}
module.exports = { CHECKS, evaluateResume, hasSection };
