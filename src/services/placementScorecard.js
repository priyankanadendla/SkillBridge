const DEFAULT_CRITERIA = Object.freeze({
  academics: 25,
  technicalSkills: 25,
  projects: 20,
  communication: 15,
  experience: 15
});
function validateCriteria(criteria = DEFAULT_CRITERIA) {
  const entries = Object.entries(criteria);
  if (!entries.length || entries.some(([key, value]) => !key || !Number.isFinite(Number(value)) || Number(value) < 0)) {
    throw new RangeError("Scorecard criteria must contain non-negative numeric weights.");
  }
  const total = entries.reduce((sum, [, value]) => sum + Number(value), 0);
  if (total !== 100) throw new RangeError("Scorecard criteria must total 100.");
  return entries;
}
function evaluatePlacementProfile(scores = {}, criteria = DEFAULT_CRITERIA) {
  const entries = validateCriteria(criteria);
  const normalized = {};
  for (const [key] of entries) {
    const score = Number(scores[key]);
    if (!Number.isFinite(score) || score < 1 || score > 5) {
      throw new RangeError(key + " score must be between 1 and 5.");
    }
    normalized[key] = score;
  }
  const weighted = entries.reduce((sum, [key, weight]) => sum + normalized[key] * Number(weight) / 5, 0);
  const strengths = entries.filter(([key]) => normalized[key] >= 4).map(([key]) => key);
  const gaps = entries.filter(([key]) => normalized[key] < 3).map(([key]) => key);
  return { scores: normalized, weightedScore: Math.round(weighted * 100) / 100,
    band: weighted >= 80 ? "high" : weighted >= 60 ? "medium" : "developing",
    strengths, gaps };
}
module.exports = { DEFAULT_CRITERIA, validateCriteria, evaluatePlacementProfile };
