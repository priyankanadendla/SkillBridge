function tokenize(value) {
  return String(value ?? "").toLowerCase().split(/[^a-z0-9+#.]+/).filter(Boolean);
}
function scoreSearchResult(opportunity, queryTerms) {
  const title = tokenize(opportunity.title), company = tokenize(opportunity.company);
  const description = tokenize(opportunity.description), skills = tokenize(opportunity.skills);
  let score = 0;
  for (const term of queryTerms) {
    if (title.includes(term)) score += 8;
    if (company.includes(term)) score += 4;
    if (skills.includes(term)) score += 6;
    if (description.includes(term)) score += 2;
  }
  return score;
}
function searchOpportunities(opportunities = [], query = "", filters = {}) {
  if (!Array.isArray(opportunities)) throw new TypeError("Opportunities must be an array.");
  const terms = [...new Set(tokenize(query))];
  const filtered = opportunities.filter(item => {
    if (filters.type && item.type !== filters.type) return false;
    if (filters.mode && String(item.mode || "").toLowerCase() !== String(filters.mode).toLowerCase()) return false;
    if (filters.location && !String(item.location || "").toLowerCase().includes(String(filters.location).toLowerCase())) return false;
    if (filters.activeOnly && item.active === false) return false;
    return true;
  }).map((item, index) => ({ item, index, score: scoreSearchResult(item, terms) }));
  return filtered.sort((a, b) => b.score - a.score || a.index - b.index)
    .filter(row => !terms.length || row.score > 0)
    .map(({ item, score }) => ({ ...item, relevanceScore: score }));
}
module.exports = { tokenize, scoreSearchResult, searchOpportunities };
