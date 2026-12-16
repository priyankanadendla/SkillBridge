const DEFAULT_RUBRIC = Object.freeze({ technical: 40, communication: 20, problemSolving: 25, confidence: 15 });
function scoreInterview(scores, rubric = DEFAULT_RUBRIC) {
  if (!scores || typeof scores !== 'object') throw new TypeError('Scores are required');
  const dimensions = Object.keys(rubric);
  const totalWeight = dimensions.reduce((sum, key) => sum + rubric[key], 0);
  if (totalWeight !== 100) throw new RangeError('Rubric weights must total 100');
  const normalized = {};
  for (const key of dimensions) {
    const value = Number(scores[key]);
    if (!Number.isFinite(value) || value < 0 || value > 5) throw new RangeError(`${key} must be between 0 and 5`);
    normalized[key] = value;
  }
  const weightedScore = dimensions.reduce((sum, key) => sum + normalized[key] * rubric[key] / 5, 0);
  return { dimensions: normalized, weightedScore: Math.round(weightedScore * 100) / 100, recommendation: weightedScore >= 75 ? 'strong' : weightedScore >= 55 ? 'consider' : 'needs-improvement' };
}
module.exports = { DEFAULT_RUBRIC, scoreInterview };
