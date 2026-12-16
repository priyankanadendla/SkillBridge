function summarizeCompanyApplications(applications = []) {
  if (!Array.isArray(applications)) throw new TypeError("Applications must be an array.");
  const companies = new Map();
  for (const application of applications) {
    const name = String(application.company || "Unknown").trim() || "Unknown";
    if (!companies.has(name)) companies.set(name, { company: name, applications: 0, selected: 0, rejected: 0, pending: 0 });
    const row = companies.get(name);
    row.applications += 1;
    if (application.status === "Selected") row.selected += 1;
    else if (application.status === "Rejected") row.rejected += 1;
    else row.pending += 1;
  }
  return [...companies.values()].map(row => ({ ...row,
    selectionRate: row.applications ? Math.round(row.selected / row.applications * 10000) / 100 : 0 }))
    .sort((a, b) => b.applications - a.applications || a.company.localeCompare(b.company));
}
module.exports = { summarizeCompanyApplications };
