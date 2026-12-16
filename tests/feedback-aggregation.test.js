const { test } = require("node:test");
const assert = require("node:assert/strict");
const { aggregateFeedback, ratingLabel } = require("../src/services/feedbackAggregation");
test("calculates average rating", () => assert.equal(aggregateFeedback([{rating:4},{rating:2}]).average,3));
test("ignores invalid ratings", () => assert.equal(aggregateFeedback([{rating:8},{rating:"bad"}]).count,0));
test("builds rating distribution", () => assert.equal(aggregateFeedback([{rating:5},{rating:5}]).distribution[5],2));
test("calculates recommendation and verified counts", () => assert.equal(aggregateFeedback([{rating:5,recommend:true,verified:true}]).verifiedCount,1));
test("labels rating bands", () => assert.equal(ratingLabel(4.8),"excellent"));
