function normalizeSkills(value) {
  return String(value || '')
    .split(/[,;\\n]/)
    .map(skill => skill.trim().toLowerCase())
    .filter(Boolean);
}

function recommendOpportunities(profileSkills, opportunities, limit = 10) {
  const skills = new Set(normalizeSkills(profileSkills));
  if (!skills.size) return [];
  return opportunities.map(opportunity => {
    const required = normalizeSkills(opportunity.skills);
    const matchedSkills = required.filter(skill => skills.has(skill));
    const score = required.length ? Math.round((matchedSkills.length / required.length) * 100) : 0;
    return { ...opportunity, matchedSkills, matchScore: score };
  }).filter(item => item.matchScore > 0)
    .sort((a,b) => b.matchScore - a.matchScore || String(a.title).localeCompare(String(b.title)))
    .slice(0, Math.max(1, Math.min(50, Number(limit) || 10)));
}

module.exports = { normalizeSkills, recommendOpportunities };
