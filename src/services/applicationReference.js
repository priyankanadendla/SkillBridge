const crypto = require("node:crypto");
function createApplicationReference({ date = new Date(), randomBytes = crypto.randomBytes } = {}) {
  const timestamp = new Date(date);
  if (!Number.isFinite(timestamp.getTime())) throw new TypeError("A valid reference date is required");
  const bytes = randomBytes(5);
  if (!Buffer.isBuffer(bytes) || bytes.length !== 5) throw new TypeError("randomBytes must return exactly five bytes");
  const day = timestamp.toISOString().slice(0, 10).replace(/-/g, "");
  return "SB-" + day + "-" + bytes.toString("hex").toUpperCase();
}
function isApplicationReference(value) {
  return /^SB-\d{8}-[A-F0-9]{10}$/.test(String(value || ""));
}
module.exports = { createApplicationReference, isApplicationReference };
