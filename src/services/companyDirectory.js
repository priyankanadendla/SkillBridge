function normalizeWebsite(value) {
  const website = String(value ?? "").trim();
  if (!website) return { website: "", domain: null };
  try {
    const candidate = website.includes("://") ? website : "https://" + website;
    const parsed = new URL(candidate);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) {
      throw new Error("unsupported website");
    }
    const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
    return { website: "https://" + domain, domain };
  } catch {
    return { valid: false, error: "INVALID_WEBSITE" };
  }
}
function normalizeCompany(input = {}) {
  const name = String(input.name ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 100) return { valid: false, error: "INVALID_NAME" };
  const web = normalizeWebsite(input.website);
  if (web.valid === false) return web;
  const location = String(input.location ?? "").trim();
  const description = String(input.description ?? "").trim();
  if (location.length > 120 || description.length > 1000) return { valid: false, error: "FIELD_TOO_LONG" };
  return { valid: true, company: {
    name, website: web.website, domain: web.domain,
    location, description,
    tags: Array.isArray(input.tags) ? [...new Set(input.tags.map(x => String(x).trim()).filter(Boolean))] : []
  }};
}
function findCompanyByDomain(companies = [], domain) {
  const normalized = String(domain ?? "").toLowerCase().replace(/^www\./, "");
  return companies.find(company => String(company.domain ?? "").toLowerCase() === normalized) || null;
}
module.exports = { normalizeCompany, normalizeWebsite, findCompanyByDomain };
