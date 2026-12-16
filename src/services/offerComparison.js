function compareOffers(offers=[]) {
 return offers.map(offer=>{
  const annual=Number(offer.annualCtc),fixed=Number(offer.fixedPay),cost=Number(offer.monthlyLivingCost||0)*12;
  if(!Number.isFinite(annual)||annual<0||!Number.isFinite(fixed)||fixed<0||!Number.isFinite(cost)||cost<0) throw new RangeError('Compensation and living costs must be non-negative numbers');
  return {...offer,annualCtc:annual,fixedPay:fixed,estimatedAnnualSavings:Math.round((fixed-cost)*100)/100};
 }).sort((a,b)=>b.estimatedAnnualSavings-a.estimatedAnnualSavings);
}
module.exports={compareOffers};