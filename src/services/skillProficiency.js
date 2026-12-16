const LEVELS = Object.freeze(["beginner", "intermediate", "advanced", "expert"]);
function normalizeProficiencies(entries = []) {
  if (!Array.isArray(entries)) throw new TypeError("proficiency entries must be an array");
  const result = new Map();
  for (const item of entries) {
    const skill = String(item?.skill || "").trim().toLowerCase();
    const level = String(item?.level || "").trim().toLowerCase();
    if (!skill || !LEVELS.includes(level)) continue;
    const years = item.yearsExperience == null ? null : Number(item.yearsExperience);
    if (years !== null && (!Number.isFinite(years) || years < 0 || years > 60)) continue;
    result.set(skill, { skill, level, yearsExperience: years, evidence: String(item.evidence || "").trim().slice(0, 300) });
  }
  return [...result.values()].map(item => ({ ...item, rank: LEVELS.indexOf(item.level) + 1 }));
}
function proficiencySummary(entries = []) {
  const normalized = normalizeProficiencies(entries);
  return { total: normalized.length,
    byLevel: Object.fromEntries(LEVELS.map(level => [level, normalized.filter(item => item.level === level).length])),
    averageRank: normalized.length ? Math.round(normalized.reduce((sum, item) => sum + item.rank, 0) / normalized.length * 100) / 100 : 0 };
}
module.exports = { LEVELS, normalizeProficiencies, proficiencySummary };
