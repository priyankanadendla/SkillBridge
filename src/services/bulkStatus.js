const ALLOWED_STATUSES = ['Applied','Under Review','Shortlisted','Rejected','Selected'];

function validateBulkStatusRequest(body = {}) {
  const status = body.status;
  const rawIds = body.applicationIds;
  if (!ALLOWED_STATUSES.includes(status)) {
    return { error: 'Invalid application status.' };
  }
  if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 100) {
    return { error: 'Provide between 1 and 100 application IDs.' };
  }
  const ids = [...new Set(rawIds.map(Number))];
  if (ids.length !== rawIds.length || ids.some(id => !Number.isSafeInteger(id) || id < 1)) {
    return { error: 'Application IDs must be unique positive integers.' };
  }
  return { status, ids };
}

module.exports = { ALLOWED_STATUSES, validateBulkStatusRequest };
