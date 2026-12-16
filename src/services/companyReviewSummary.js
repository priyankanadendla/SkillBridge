function summarizeCompanyReviews(reviews=[]) {
 const valid=reviews.filter(x=>x&&Number.isFinite(Number(x.rating))&&Number(x.rating)>=1&&Number(x.rating)<=5);
 const average=valid.length?valid.reduce((s,x)=>s+Number(x.rating),0)/valid.length:0;
 const recommend=valid.filter(x=>x.recommend===true).length;
 return {reviewCount:valid.length,averageRating:Math.round(average*100)/100,recommendationPercent:valid.length?Math.round(recommend/valid.length*100):0,verifiedCount:valid.filter(x=>x.verified===true).length};
}
module.exports={summarizeCompanyReviews};