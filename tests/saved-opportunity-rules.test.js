const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeOpportunityId } = require('../src/services/savedOpportunityRules');

test('accepts positive safe integer opportunity identifiers', () => {
  assert.equal(normalizeOpportunityId('42'), 42);
  assert.equal(normalizeOpportunityId(7), 7);
});

test('rejects missing, fractional, unsafe and non-numeric identifiers', () => {
  for (const value of ['', null, undefined, 'abc', 0, -2, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(normalizeOpportunityId(value), null);
  }
});
