function normalizeDomain(value) {
  let domain = String(value || "").trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/:?#]/)[0];
  return domain.replace(/\.$/, "");
}
function isAllowedCompanyEmail(email, allowedDomains = []) {
  const address = String(email || "").trim().toLowerCase();
  const at = address.lastIndexOf("@");
  if (at <= 0 || at !== address.indexOf("@") || at === address.length - 1) return false;
  const local = address.slice(0, at), domain = normalizeDomain(address.slice(at + 1));
  if (!local || !domain.includes(".") || /\s/.test(address)) return false;
  return allowedDomains.map(normalizeDomain).filter(Boolean)
    .some(allowed => domain === allowed || domain.endsWith("." + allowed));
}
function filterAllowedCompanyEmails(emails = [], domains = []) {
  return emails.filter(email => isAllowedCompanyEmail(email, domains));
}
module.exports = { normalizeDomain, isAllowedCompanyEmail, filterAllowedCompanyEmails };
