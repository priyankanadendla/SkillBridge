const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBulkStatusRequest } = require('../src/services/bulkStatus');

test('validateBulkStatusRequest accepts valid unique IDs and a known status', () => {
  assert.deepEqual(validateBulkStatusRequest({ status: 'Shortlisted', applicationIds: [1, '2'] }), { status: 'Shortlisted', ids: [1, 2] });
});

test('validateBulkStatusRequest rejects duplicate, invalid, and oversized ID lists', () => {
  assert.match(validateBulkStatusRequest({ status: 'Selected', applicationIds: [1, 1] }).error, /unique/);
  assert.match(validateBulkStatusRequest({ status: 'Selected', applicationIds: [0] }).error, /positive/);
  assert.match(validateBulkStatusRequest({ status: 'Selected', applicationIds: [] }).error, /between/);
  assert.match(validateBulkStatusRequest({ status: 'Selected', applicationIds: Array.from({ length: 101 }, (_, i) => i + 1) }).error, /between/);
});

test('validateBulkStatusRequest rejects unsupported statuses', () => {
  assert.match(validateBulkStatusRequest({ status: 'Pending', applicationIds: [1] }).error, /Invalid/);
});
