function normalizeSkills(values = []) {
  return [...new Set(values.filter((value) => typeof value === 'string').map((value) => value.trim().toLowerCase()).filter(Boolean))];
}
function analyzeSkillGap(studentSkills = [], requiredSkills = []) {
  const owned = normalizeSkills(studentSkills);
  const required = normalizeSkills(requiredSkills);
  const ownedSet = new Set(owned);
  const matched = required.filter((skill) => ownedSet.has(skill));
  const missing = required.filter((skill) => !ownedSet.has(skill));
  return { matched, missing, matchCount: matched.length, requiredCount: required.length, matchPercent: required.length ? Math.round((matched.length / required.length) * 100) : 0 };
}
module.exports = { normalizeSkills, analyzeSkillGap };
