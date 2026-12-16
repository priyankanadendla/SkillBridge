const { normalizeText } = require("./textSafety");
const DIMENSIONS = Object.freeze(["communication", "technicalGuidance", "preparedness", "actionability"]);
function normalizeMentorFeedback(input = {}) {
  const ratings = {};
  for (const dimension of DIMENSIONS) {
    const value = Number(input[dimension]);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new RangeError(dimension + " must be an integer from 1 to 5");
    }
    ratings[dimension] = value;
  }
  const comment = normalizeText(input.comment, { maxLength: 1000, allowNewlines: true }).value;
  const tags = [...new Set((Array.isArray(input.tags) ? input.tags : [])
    .map(tag => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 8);
  return { ratings, comment, tags,
    average: Math.round(DIMENSIONS.reduce((sum, key) => sum + ratings[key], 0) / DIMENSIONS.length * 100) / 100,
    submittedAt: new Date().toISOString() };
}
function summarizeMentorFeedback(entries = []) {
  const rows = Array.isArray(entries) ? entries : [];
  const valid = rows.filter(item => item && Number.isFinite(Number(item.average)));
  const tagCounts = {};
  for (const item of valid) {
    for (const tag of item.tags || []) tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  }
  return { count: valid.length,
    average: valid.length ? Math.round(valid.reduce((sum, item) => sum + Number(item.average), 0) / valid.length * 100) / 100 : 0,
    commonTags: Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tag, count]) => ({ tag, count })) };
}
module.exports = { DIMENSIONS, normalizeMentorFeedback, summarizeMentorFeedback };
