function canReadDocument(actor = {}, document = {}) {
  if (!actor.id || !document) return false;
  if (actor.role === "admin") return true;
  if (actor.role === "student") return String(actor.id) === String(document.user_id ?? document.userId);
  if (actor.role === "mentor") return String(actor.id) === String(document.mentor_id ?? document.mentorId);
  return false;
}
function canReviewDocument(actor = {}, document = {}) {
  return Boolean(actor.id && actor.role === "admin" && document && document.id);
}
function assertDocumentAccess(actor, document, action = "read") {
  const allowed = action === "review" ? canReviewDocument(actor, document) : canReadDocument(actor, document);
  if (!allowed) {
    const error = new Error("You do not have permission to access this document.");
    error.code = "DOCUMENT_ACCESS_DENIED";
    error.statusCode = 403;
    throw error;
  }
  return true;
}
module.exports = { canReadDocument, canReviewDocument, assertDocumentAccess };
