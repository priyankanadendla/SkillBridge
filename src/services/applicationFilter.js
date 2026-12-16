function matchesApplication(application, filters = {}) {
  if (filters.status && application.status !== filters.status) return false;
  if (filters.company && !String(application.company || "").toLowerCase().includes(String(filters.company).toLowerCase())) return false;
  if (filters.studentId != null && String(application.user_id) !== String(filters.studentId)) return false;
  if (filters.opportunityId != null && String(application.opportunity_id) !== String(filters.opportunityId)) return false;
  if (filters.fromDate && String(application.applied_at || "").slice(0, 10) < filters.fromDate) return false;
  if (filters.toDate && String(application.applied_at || "").slice(0, 10) > filters.toDate) return false;
  return true;
}
function filterApplications(applications = [], filters = {}) {
  if (!Array.isArray(applications)) throw new TypeError("Applications must be an array.");
  const rows = applications.filter(item => matchesApplication(item, filters));
  const sortField = ["applied_at", "company", "status"].includes(filters.sortBy) ? filters.sortBy : "applied_at";
  const direction = filters.direction === "asc" ? 1 : -1;
  rows.sort((a, b) => String(a[sortField] || "").localeCompare(String(b[sortField] || "")) * direction);
  return rows;
}
module.exports = { matchesApplication, filterApplications };
