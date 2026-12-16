const CHECKS = Object.freeze([
  { key: "profile", label: "Complete your personal profile", weight: 20 },
  { key: "skills", label: "Add at least three skills", weight: 20 },
  { key: "applications", label: "Submit an application", weight: 20 },
  { key: "resume", label: "Add a resume", weight: 20 },
  { key: "practice", label: "Complete three practice sessions", weight: 20 }
]);
function hasThreeSkills(value) {
  const rows = Array.isArray(value) ? value : String(value || "").split(/[,;]+/);
  return new Set(rows.map(item => String(item).trim().toLowerCase()).filter(Boolean)).size >= 3;
}
function calculateReadiness(profile = {}, activity = {}) {
  const values = {
    profile: Boolean(profile.name && profile.email && profile.department),
    skills: hasThreeSkills(profile.skills),
    applications: Number(activity.applications || 0) >= 1,
    resume: Boolean(profile.resumeUrl || activity.resumeComplete),
    practice: Number(activity.practiceSessions || 0) >= 3
  };
  const checks = CHECKS.map(item => ({ ...item, complete: values[item.key] }));
  const completed = checks.filter(item => item.complete);
  const missing = checks.filter(item => !item.complete);
  const score = checks.reduce((sum, item) => sum + (item.complete ? item.weight : 0), 0);
  return { score, completed: completed.map(item => item.key), missing: missing.map(item => item.key),
    total: checks.length, checks, level: score >= 80 ? "ready" : score >= 40 ? "in_progress" : "starting" };
}
module.exports = { calculateReadiness, hasThreeSkills, CHECKS };
