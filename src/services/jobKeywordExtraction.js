function escapeRegExp(value) {
  return String(value).replace(/[.*+?^{}()|[\]\\]/g, "\\$&").replace(/\$/g, "\\$");
}
function extractSkillKeywords(description = "", catalog = []) {
  const source = String(description).toLowerCase();
  const seen = new Set(), results = [];
  for (const raw of catalog) {
    if (typeof raw !== "string" || !raw.trim()) continue;
    const skill = raw.trim().toLowerCase();
    const pattern = new RegExp("(^|[^a-z0-9+#.])" + escapeRegExp(skill) + "([^a-z0-9+#.]|$)", "i");
    if (pattern.test(source) && !seen.has(skill)) { seen.add(skill); results.push(skill); }
  }
  return results;
}
function countSkillMentions(description = "", skills = []) {
  const source = String(description).toLowerCase();
  return skills.reduce((counts, skill) => {
    const escaped = escapeRegExp(skill);
    const matches = source.match(new RegExp("(^|[^a-z0-9+#.])" + escaped + "([^a-z0-9+#.]|$)", "gi"));
    counts[skill] = matches ? matches.length : 0;
    return counts;
  }, {});
}
module.exports = { extractSkillKeywords, escapeRegExp, countSkillMentions };
