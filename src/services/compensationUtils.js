function normalizeCompensation(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return { raw, amount: null, currency: null, period: null };
  const cleaned = raw.replace(/,/g, "");
  const amountMatch = cleaned.match(/(?:₹|INR|Rs\.?|\$)?\s*(\d+(?:\.\d+)?)/i);
  const amount = amountMatch ? Number(amountMatch[1]) : null;
  const currency = /₹|INR|Rs\.?/i.test(raw) ? "INR" : /\$/.test(raw) ? "USD" : null;
  const period = /month|monthly|\/\s*month/i.test(raw) ? "monthly" :
    /year|annual|lpa|per annum/i.test(raw) ? "annual" : null;
  const normalizedAnnualAmount = amount === null ? null :
    period === "monthly" ? amount * 12 : period === "annual" ? amount : null;
  return { raw, amount, currency, period, normalizedAnnualAmount };
}
function formatCompensation({ amount, currency = "INR", period = "annual" } = {}) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) throw new RangeError("amount must be non-negative");
  if (!["INR", "USD"].includes(currency)) throw new Error("unsupported currency");
  if (!["monthly", "annual"].includes(period)) throw new Error("unsupported compensation period");
  const symbol = currency === "INR" ? "₹" : "$";
  return symbol + value.toLocaleString("en-IN") + (period === "monthly" ? " / month" : " / year");
}
module.exports = { normalizeCompensation, formatCompensation };
