const { test } = require("node:test");
const assert = require("node:assert/strict");
const { summarizeCompanyReviews } = require("../src/services/companyReviewSummary");
test("summarizes rating and recommendation", () => {
  const result = summarizeCompanyReviews([{ rating: 4, recommend: true }, { rating: 2, recommend: false }]);
  assert.equal(result.averageRating, 3);
  assert.equal(result.recommendationPercent, 50);
});
test("counts verified reviews", () => assert.equal(summarizeCompanyReviews([{ rating: 5, verified: true }]).verifiedCount, 1));
test("handles no reviews", () => assert.equal(summarizeCompanyReviews([]).averageRating, 0));
test("ignores ratings outside the supported scale", () => assert.equal(summarizeCompanyReviews([{ rating: 8 }]).reviewCount, 0));
test("returns a five-point distribution", () => assert.equal(summarizeCompanyReviews([{ rating: 5 }]).distribution[5], 1));
