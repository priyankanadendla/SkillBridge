const {test}=require('node:test');const a=require('node:assert/strict');const {aggregateFeedback}=require('../src/services/feedbackAggregation');
test('calculates average rating',()=>a.equal(aggregateFeedback([{rating:4},{rating:2}]).average,3));
test('ignores invalid ratings',()=>a.equal(aggregateFeedback([{rating:8},{rating:'bad'}]).count,0));
test('builds rating distribution',()=>a.equal(aggregateFeedback([{rating:5},{rating:5}]).distribution[5],2));