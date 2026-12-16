function normalizeReview(review) {
  const rating = Number(review?.rating);
  if (!review || !Number.isFinite(rating) || rating < 1 || rating > 5) return null;
  return { ...review, rating };
}
function summarizeCompanyReviews(reviews = []) {
  if (!Array.isArray(reviews)) throw new TypeError("reviews must be an array");
  const valid = reviews.map(normalizeReview).filter(Boolean);
  const average = valid.length ? valid.reduce((sum, item) => sum + item.rating, 0) / valid.length : 0;
  const recommend = valid.filter(item => item.recommend === true).length;
  const verified = valid.filter(item => item.verified === true);
  const distribution = Object.fromEntries([1, 2, 3, 4, 5].map(rating =>
    [rating, valid.filter(item => item.rating === rating).length]));
  return { reviewCount: valid.length, averageRating: Math.round(average * 100) / 100,
    recommendationPercent: valid.length ? Math.round(recommend / valid.length * 100) : 0,
    verifiedCount: verified.length, verificationPercent: valid.length ? Math.round(verified.length / valid.length * 100) : 0,
    distribution };
}
module.exports = { summarizeCompanyReviews, normalizeReview };
