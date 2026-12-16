function normalizePhone(value, options = {}) {
  const raw = String(value ?? "").trim();
  const cleaned = raw.replace(/[\s().-]/g, "");
  const defaultCountryCode = String(options.defaultCountryCode || "").replace(/\D/g, "");
  let normalized = cleaned;
  if (!normalized.startsWith("+") && defaultCountryCode && /^\d{8,12}$/.test(normalized)) {
    normalized = "+" + defaultCountryCode + normalized;
  }
  if (!/^\+?[1-9]\d{7,14}$/.test(normalized)) return { valid: false, phone: null };
  return { valid: true, phone: normalized.startsWith("+") ? normalized : "+" + normalized };
}
function maskPhone(value) {
  const result = normalizePhone(value);
  if (!result.valid) return null;
  return result.phone.slice(0, 3) + "*".repeat(Math.max(0, result.phone.length - 5)) + result.phone.slice(-2);
}
module.exports = { normalizePhone, maskPhone };
