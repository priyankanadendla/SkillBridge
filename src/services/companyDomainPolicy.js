function normalizeDomain(value) {
  return String(value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}
function isAllowedCompanyEmail(email, allowedDomains = []) {
  const address = String(email || '').trim().toLowerCase();
  const at = address.lastIndexOf('@');
  if (at <= 0 || at === address.length - 1) return false;
  const domain = normalizeDomain(address.slice(at + 1));
  return allowedDomains.map(normalizeDomain).filter(Boolean).some((allowed) => domain === allowed || domain.endsWith(`.${allowed}`));
}
module.exports = { normalizeDomain, isAllowedCompanyEmail };
