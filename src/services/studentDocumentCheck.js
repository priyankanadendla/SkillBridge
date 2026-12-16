const REQUIRED = Object.freeze(["resume", "identity-proof", "transcript"]);
function normalizeDocument(document) {
  if (!document || !document.type || !document.url) return null;
  return { ...document, type: String(document.type).toLowerCase(), status: String(document.status || "submitted").toLowerCase() };
}
function checkStudentDocuments(documents = [], requiredTypes = REQUIRED) {
  if (!Array.isArray(documents) || !Array.isArray(requiredTypes)) throw new TypeError("documents and requiredTypes must be arrays");
  const valid = documents.map(normalizeDocument).filter(Boolean);
  const approved = new Set(valid.filter(item => item.status === "approved").map(item => item.type));
  const submitted = new Set(valid.map(item => item.type));
  const checks = requiredTypes.map(type => ({ type, provided: submitted.has(type), approved: approved.has(type) }));
  const missing = checks.filter(item => !item.provided).map(item => item.type);
  const pending = checks.filter(item => item.provided && !item.approved).map(item => item.type);
  const completed = checks.filter(item => item.approved).length;
  return { checks, missing, pending, complete: checks.every(item => item.approved),
    completionPercent: checks.length ? Math.round(completed / checks.length * 100) : 100 };
}
module.exports = { REQUIRED, checkStudentDocuments, normalizeDocument };
