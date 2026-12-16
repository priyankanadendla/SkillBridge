const APPLICATION_STATUSES = Object.freeze([
  'Applied',
  'Under Review',
  'Shortlisted',
  'Rejected',
  'Selected'
]);

function canonicalStatus(value) {
  const normalized = String(value ?? '').trim().toLowerCase();
  return APPLICATION_STATUSES.find(status => status.toLowerCase() === normalized) || null;
}

function validateStatusTransition(currentValue, nextValue) {
  const currentStatus = canonicalStatus(currentValue);
  const nextStatus = canonicalStatus(nextValue);

  if (!currentStatus) {
    return { valid: false, changed: false, error: 'Current application status is invalid.' };
  }
  if (!nextStatus) {
    return { valid: false, changed: false, error: 'Invalid application status.' };
  }

  return {
    valid: true,
    changed: currentStatus !== nextStatus,
    previousStatus: currentStatus,
    nextStatus
  };
}

function createInitialHistoryEntry(applicationId, actorId) {
  if (!Number.isSafeInteger(Number(applicationId)) || Number(applicationId) <= 0) {
    throw new TypeError('A valid application ID is required.');
  }
  if (!Number.isSafeInteger(Number(actorId)) || Number(actorId) <= 0) {
    throw new TypeError('A valid actor ID is required.');
  }
  return {
    applicationId: Number(applicationId),
    previousStatus: null,
    newStatus: 'Applied',
    changedById: Number(actorId),
    note: 'Application submitted'
  };
}

module.exports = {
  APPLICATION_STATUSES,
  canonicalStatus,
  validateStatusTransition,
  createInitialHistoryEntry
};
