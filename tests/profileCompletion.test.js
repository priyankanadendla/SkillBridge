const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateProfileCompletion } = require('../src/services/profileCompletion');

test('calculateProfileCompletion returns a full score for a complete profile', () => {
  const result = calculateProfileCompletion({ name: 'Asha', email: 'asha@example.com', department: 'IT', graduation_year: 2027, skills: 'Java, SQL' });
  assert.equal(result.percentage, 100);
  assert.equal(result.isComplete, true);
  assert.deepEqual(result.missingFields, []);
});

test('calculateProfileCompletion identifies missing profile fields', () => {
  const result = calculateProfileCompletion({ name: 'Asha', email: 'asha@example.com', skills: '' });
  assert.equal(result.percentage, 40);
  assert.equal(result.isComplete, false);
  assert.deepEqual(result.missingFields, ['Department','Graduation year']);
});
