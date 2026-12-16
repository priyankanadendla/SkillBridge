const CHECKS = Object.freeze(['contact', 'summary', 'education', 'skills', 'projects', 'experience']);
function evaluateResume(profile = {}) {
  const checks = CHECKS.map((key) => ({ key, complete: Array.isArray(profile[key]) ? profile[key].length > 0 : typeof profile[key] === 'string' && profile[key].trim().length > 0 }));
  const completed = checks.filter((item) => item.complete).length;
  return { checks, completed, total: CHECKS.length, score: Math.round(completed / CHECKS.length * 100), ready: completed === CHECKS.length };
}
module.exports = { CHECKS, evaluateResume };
