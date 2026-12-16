function normalize(value) { return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " "); }
function unique(values) { return [...new Set((Array.isArray(values) ? values : []).map(normalize).filter(Boolean))]; }
function buildSkillGapReport(studentSkills = [], opportunities = []) {
  const owned = new Set(unique(studentSkills));
  if (!Array.isArray(opportunities)) throw new TypeError("Opportunities must be an array.");
  const roles = opportunities.map(job => {
    const required = unique(job.skills);
    const matched = required.filter(skill => owned.has(skill));
    const missing = required.filter(skill => !owned.has(skill));
    const coverage = required.length ? Math.round(matched.length / required.length * 100) : 100;
    return { opportunityId: job.id ?? null, title: String(job.title || "Untitled role"),
      company: String(job.company || "Unknown"), required, matched, missing,
      coveragePercent: coverage, gapSeverity: coverage >= 80 ? "low" : coverage >= 50 ? "medium" : "high" };
  }).sort((a, b) => b.coveragePercent - a.coveragePercent);
  const demand = new Map();
  for (const role of roles) for (const skill of role.missing) demand.set(skill, (demand.get(skill) || 0) + 1);
  const priorities = [...demand.entries()].map(([skill, rolesDemanding]) => ({ skill, rolesDemanding }))
    .sort((a, b) => b.rolesDemanding - a.rolesDemanding || a.skill.localeCompare(b.skill));
  return { ownedSkills: [...owned].sort(), roles, priorityGaps: priorities,
    totalRoles: roles.length, averageCoverage: roles.length
      ? Math.round(roles.reduce((sum, role) => sum + role.coveragePercent, 0) / roles.length) : 0 };
}
module.exports = { buildSkillGapReport, normalize, unique };
