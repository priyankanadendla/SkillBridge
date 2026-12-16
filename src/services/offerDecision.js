function normalizeOffer(offer = {}) {
  const fixed = Number(offer.fixedPay);
  const variable = Number(offer.variablePay || 0);
  const monthlyCost = Number(offer.monthlyLivingCost || 0);
  const commuteCost = Number(offer.monthlyCommuteCost || 0);
  if ([fixed, variable, monthlyCost, commuteCost].some(value => !Number.isFinite(value) || value < 0)) {
    throw new RangeError("Offer compensation and costs must be non-negative numbers.");
  }
  const annualCost = (monthlyCost + commuteCost) * 12;
  return { ...offer, fixedPay: fixed, variablePay: variable,
    estimatedAnnualSavings: Math.round((fixed + variable - annualCost) * 100) / 100,
    annualLivingAndCommuteCost: annualCost };
}
function scoreOffer(offer, preferences = {}) {
  const normalized = normalizeOffer(offer);
  const salary = Number(preferences.salaryWeight ?? 70);
  const location = Number(preferences.locationWeight ?? 20);
  const growth = Number(preferences.growthWeight ?? 10);
  if ([salary, location, growth].some(value => !Number.isFinite(value) || value < 0) || salary + location + growth !== 100) {
    throw new RangeError("Offer preference weights must be non-negative and total 100.");
  }
  const salaryScore = Math.min(100, Math.round(normalized.estimatedAnnualSavings / Math.max(1, Number(preferences.targetSavings) || normalized.estimatedAnnualSavings || 1) * 100));
  const locationScore = preferences.preferredLocation && String(offer.location || "").toLowerCase().includes(String(preferences.preferredLocation).toLowerCase()) ? 100 : 50;
  const growthScore = Math.max(0, Math.min(100, Number(offer.growthScore) || 50));
  const score = Math.round((salaryScore * salary + locationScore * location + growthScore * growth) / 100);
  return { ...normalized, score, salaryScore, locationScore, growthScore };
}
function rankOffers(offers = [], preferences = {}) {
  if (!Array.isArray(offers)) throw new TypeError("Offers must be an array.");
  const normalized = offers.map(normalizeOffer);
  const targetSavings = preferences.targetSavings ?? Math.max(1, ...normalized.map(item => item.estimatedAnnualSavings));
  return normalized.map(offer => scoreOffer(offer, { ...preferences, targetSavings }))
    .sort((a, b) => b.score - a.score);
}
module.exports = { normalizeOffer, scoreOffer, rankOffers };
