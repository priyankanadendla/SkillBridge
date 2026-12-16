function isPrivateHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return true;
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
    const parts = host.split(".").map(Number);
    if (parts.some(part => part > 255)) return true;
    return parts[0] === 10 || parts[0] === 127 || parts[0] === 0 ||
      (parts[0] === 192 && parts[1] === 168) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31);
  }
  return false;
}
function validateExternalUrl(value, { protocols = ["https:"], allowPrivateHosts = false } = {}) {
  try {
    const url = new URL(String(value));
    if (!protocols.includes(url.protocol)) return { valid: false, reason: "UNSUPPORTED_PROTOCOL" };
    if (url.username || url.password) return { valid: false, reason: "CREDENTIALS_NOT_ALLOWED" };
    if (!url.hostname.includes(".")) return { valid: false, reason: "INVALID_HOST" };
    if (!allowPrivateHosts && isPrivateHost(url.hostname)) return { valid: false, reason: "PRIVATE_HOST_NOT_ALLOWED" };
    return { valid: true, url: url.toString() };
  } catch {
    return { valid: false, reason: "INVALID_URL" };
  }
}
module.exports = { validateExternalUrl, isPrivateHost };
