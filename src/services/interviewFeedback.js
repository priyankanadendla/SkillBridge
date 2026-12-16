const DEFAULT_RUBRIC = Object.freeze({ technical: 40, communication: 20, problemSolving: 25, confidence: 15 });
function validateRubric(rubric) {
  if (!rubric || typeof rubric !== "object" || !Object.keys(rubric).length) throw new TypeError("Rubric is required");
  const weights = Object.values(rubric).map(Number);
  if (weights.some(weight => !Number.isFinite(weight) || weight < 0)) throw new RangeError("Rubric weights must be non-negative");
  if (weights.reduce((sum, weight) => sum + weight, 0) !== 100) throw new RangeError("Rubric weights must total 100");
}
function scoreInterview(scores, rubric = DEFAULT_RUBRIC) {
  if (!scores || typeof scores !== "object") throw new TypeError("Scores are required");
  validateRubric(rubric);
  const dimensions = Object.keys(rubric), normalized = {};
  for (const key of dimensions) {
    const value = Number(scores[key]);
    if (!Number.isFinite(value) || value < 0 || value > 5) throw new RangeError(key + " must be between 0 and 5");
    normalized[key] = value;
  }
  const weightedScore = dimensions.reduce((sum, key) => sum + normalized[key] * rubric[key] / 5, 0);
  return { dimensions: normalized, weightedScore: Math.round(weightedScore * 100) / 100,
    recommendation: weightedScore >= 75 ? "strong" : weightedScore >= 55 ? "consider" : "needs-improvement",
    strengths: dimensions.filter(key => normalized[key] >= 4),
    developmentAreas: dimensions.filter(key => normalized[key] < 3) };
}
module.exports = { DEFAULT_RUBRIC, scoreInterview, validateRubric };
