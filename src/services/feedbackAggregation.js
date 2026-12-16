function aggregateFeedback(entries = []) {
  if (!Array.isArray(entries)) throw new TypeError("feedback entries must be an array");
  const valid = entries.filter(item => item && Number.isFinite(Number(item.rating)) &&
    Number(item.rating) >= 1 && Number(item.rating) <= 5);
  const total = valid.reduce((sum, item) => sum + Number(item.rating), 0);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  valid.forEach(item => { distribution[Number(item.rating)] += 1; });
  const average = valid.length ? total / valid.length : 0;
  const recommend = valid.filter(item => item.recommend === true).length;
  return { count: valid.length, average: Math.round(average * 100) / 100, distribution,
    recommendationPercent: valid.length ? Math.round(recommend / valid.length * 100) : 0,
    verifiedCount: valid.filter(item => item.verified === true).length };
}
function ratingLabel(average) {
  const score = Number(average);
  if (!Number.isFinite(score) || score < 0 || score > 5) throw new RangeError("average rating must be between 0 and 5");
  return score >= 4.5 ? "excellent" : score >= 3.5 ? "good" : score >= 2.5 ? "mixed" : score > 0 ? "poor" : "unrated";
}
module.exports = { aggregateFeedback, ratingLabel };
