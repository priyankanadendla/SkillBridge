const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  APPLICATION_STATUSES,
  canonicalStatus,
  validateStatusTransition,
  createInitialHistoryEntry
} = require('../src/services/applicationStatusHistory');

test('exposes the supported application lifecycle statuses', () => {
  assert.deepEqual(APPLICATION_STATUSES, ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Selected']);
});

test('normalizes valid statuses without changing their canonical labels', () => {
  assert.equal(canonicalStatus(' selected '), 'Selected');
  assert.equal(canonicalStatus('UNDER REVIEW'), 'Under Review');
  assert.equal(canonicalStatus('unknown'), null);
});

test('validates a real status change and preserves both states', () => {
  assert.deepEqual(validateStatusTransition('Applied', 'Shortlisted'), {
    valid: true,
    changed: true,
    previousStatus: 'Applied',
    nextStatus: 'Shortlisted'
  });
});

test('treats a repeated status as a no-op and rejects invalid states', () => {
  assert.equal(validateStatusTransition('Selected', 'selected').changed, false);
  assert.equal(validateStatusTransition('Applied', 'not-a-status').valid, false);
  assert.equal(validateStatusTransition('broken', 'Selected').valid, false);
});

test('builds an initial history event only for valid positive identifiers', () => {
  assert.deepEqual(createInitialHistoryEntry(12, 3), {
    applicationId: 12,
    previousStatus: null,
    newStatus: 'Applied',
    changedById: 3,
    note: 'Application submitted'
  });
  assert.throws(() => createInitialHistoryEntry(0, 3), /application ID/);
  assert.throws(() => createInitialHistoryEntry(12, -1), /actor ID/);
});
