function normalizeOffer(offer = {}) {
  const annual = Number(offer.annualCtc);
  const fixed = Number(offer.fixedPay);
  const monthlyCost = Number(offer.monthlyLivingCost ?? 0);
  const bonus = Number(offer.annualBonus ?? 0);
  const relocation = Number(offer.relocationAllowance ?? 0);
  const values = [annual, fixed, monthlyCost, bonus, relocation];
  if (values.some(value => !Number.isFinite(value) || value < 0)) {
    throw new RangeError("Compensation and living costs must be non-negative numbers");
  }
  if (fixed > annual) throw new RangeError("fixed pay cannot exceed annual CTC");
  const annualLivingCost = monthlyCost * 12;
  const estimatedSavings = fixed + bonus + relocation - annualLivingCost;
  return { ...offer, annualCtc: annual, fixedPay: fixed, monthlyLivingCost: monthlyCost,
    annualBonus: bonus, relocationAllowance: relocation,
    estimatedAnnualLivingCost: annualLivingCost,
    estimatedAnnualSavings: Math.round(estimatedSavings * 100) / 100 };
}
function compareOffers(offers = []) {
  if (!Array.isArray(offers)) throw new TypeError("offers must be an array");
  return offers.map(normalizeOffer)
    .sort((a, b) => b.estimatedAnnualSavings - a.estimatedAnnualSavings);
}
function recommendOffer(offers = [], preferences = {}) {
  const ranked = compareOffers(offers);
  if (!ranked.length) return { recommendation: null, alternatives: [] };
  const preferredLocation = String(preferences.location || "").toLowerCase();
  const preferred = preferredLocation
    ? ranked.find(offer => String(offer.location || "").toLowerCase().includes(preferredLocation))
    : null;
  return { recommendation: preferred || ranked[0], alternatives: ranked.filter(item => item !== (preferred || ranked[0])) };
}
module.exports = { compareOffers, normalizeOffer, recommendOffer };
