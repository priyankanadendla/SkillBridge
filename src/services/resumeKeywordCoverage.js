function normalizeTerms(values) {
  const list = Array.isArray(values) ? values : String(values ?? "").split(/[,;\n]+/);
  return [...new Set(list.map(value => String(value).trim().toLowerCase()).filter(Boolean))];
}
function calculateKeywordCoverage(resumeText = "", targetKeywords = []) {
  const text = String(resumeText ?? "").toLowerCase();
  const keywords = normalizeTerms(targetKeywords);
  const matched = keywords.filter(keyword => text.includes(keyword));
  const missing = keywords.filter(keyword => !text.includes(keyword));
  return { totalKeywords: keywords.length, matched, missing,
    coveragePercent: keywords.length ? Math.round(matched.length / keywords.length * 100) : 100,
    disclaimer: "Keyword coverage is a writing aid, not an ATS ranking or hiring guarantee." };
}
function suggestKeywordPlacement(resumeSections = {}, missingKeywords = []) {
  const suggestions = [];
  const skillsText = String(resumeSections.skills || "").toLowerCase();
  const projectText = String(resumeSections.projects || "").toLowerCase();
  for (const keyword of normalizeTerms(missingKeywords)) {
    const section = skillsText.includes(keyword) ? "skills" :
      projectText.includes(keyword) ? "projects" : "skills_or_projects";
    suggestions.push({ keyword, suggestedSection: section });
  }
  return suggestions;
}
module.exports = { normalizeTerms, calculateKeywordCoverage, suggestKeywordPlacement };
