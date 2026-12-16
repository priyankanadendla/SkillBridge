const {test}=require('node:test');const a=require('node:assert/strict');const {summarizeCompanyReviews}=require('../src/services/companyReviewSummary');
test('summarizes rating and recommendation',()=>{const r=summarizeCompanyReviews([{rating:4,recommend:true},{rating:2,recommend:false}]);a.equal(r.averageRating,3);a.equal(r.recommendationPercent,50);});
test('counts verified reviews',()=>a.equal(summarizeCompanyReviews([{rating:5,verified:true}]).verifiedCount,1));
test('handles no reviews',()=>a.equal(summarizeCompanyReviews([]).averageRating,0));