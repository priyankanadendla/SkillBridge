function normalizeEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { valid: false, email: null };
  const [local, domain] = email.split("@");
  if (local.length > 64 || domain.split(".").some(part => !part || part.length > 63)) return { valid: false, email: null };
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return { valid: false, email: null };
  return { valid: true, email };
}
function maskEmail(value) {
  const result = normalizeEmail(value);
  if (!result.valid) return null;
  const [local, domain] = result.email.split("@");
  const visible = local.slice(0, Math.min(2, local.length));
  return visible + "*".repeat(Math.max(2, local.length - visible.length)) + "@" + domain;
}
module.exports = { normalizeEmail, maskEmail };
