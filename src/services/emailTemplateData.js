function safeText(value, maxLength = 200) {
  return String(value ?? "").normalize("NFKC").replace(/[<>]/g, "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}
function buildEmailTemplateData({ student = {}, opportunity = {}, application = {} } = {}) {
  const studentName = safeText(student.name, 100) || "Student";
  const opportunityTitle = safeText(opportunity.title, 160) || "Opportunity";
  const companyName = safeText(opportunity.companyName ?? opportunity.company, 120) || "Company";
  const applicationReference = safeText(application.reference, 80);
  const status = safeText(application.status, 40);
  return { studentName, opportunityTitle, companyName, applicationReference, status,
    hasReference: Boolean(applicationReference), hasStatus: Boolean(status) };
}
module.exports = { buildEmailTemplateData, safeText };
