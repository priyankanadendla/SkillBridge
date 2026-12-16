const DIMENSIONS = Object.freeze(["technical", "communication", "problemSolving", "ownership", "learningAgility"]);
const DEFAULT_WEIGHTS = Object.freeze({ technical: 30, communication: 20, problemSolving: 25, ownership: 15, learningAgility: 10 });
function validateWeights(weights = DEFAULT_WEIGHTS) {
  const values = DIMENSIONS.map(key => Number(weights[key]));
  if (values.some(value => !Number.isFinite(value) || value < 0) ||
      values.reduce((sum, value) => sum + value, 0) !== 100) {
    throw new RangeError("Interview scorecard weights must total 100.");
  }
}
function scoreInterviewScorecard(scores = {}, weights = DEFAULT_WEIGHTS) {
  validateWeights(weights);
  const normalized = {};
  for (const dimension of DIMENSIONS) {
    const score = Number(scores[dimension]);
    if (!Number.isInteger(score) || score < 1 || score > 5) throw new RangeError(dimension + " must be between 1 and 5.");
    normalized[dimension] = score;
  }
  const weighted = DIMENSIONS.reduce((sum, key) => sum + normalized[key] * Number(weights[key]) / 5, 0);
  const strengths = DIMENSIONS.filter(key => normalized[key] >= 4);
  const improvementAreas = DIMENSIONS.filter(key => normalized[key] <= 2);
  return { scores: normalized, weights: { ...weights }, score: Math.round(weighted * 100) / 100,
    decision: weighted >= 80 ? "strong_yes" : weighted >= 65 ? "yes" : weighted >= 50 ? "hold" : "no",
    strengths, improvementAreas };
}
function compareScorecards(scorecards = []) {
  if (!Array.isArray(scorecards)) throw new TypeError("Scorecards must be an array.");
  return scorecards.map((item, index) => ({ ...item, index }))
    .sort((a, b) => Number(b.score) - Number(a.score) || a.index - b.index)
    .map(({ index, ...item }) => item);
}
module.exports = { DIMENSIONS, DEFAULT_WEIGHTS, validateWeights, scoreInterviewScorecard, compareScorecards };
