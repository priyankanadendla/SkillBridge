const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRegistrationInput, validateProfileInput } = require('../src/utils/validation');

test('registration validation normalizes valid values', () => {
  const result = validateRegistrationInput({ name: '  Priya  ', email: ' PRIYA@EXAMPLE.COM ', password: 'password123', graduationYear: '2027', skills: 'Java, SQL' });
  assert.deepEqual(result.value, { name: 'Priya', email: 'priya@example.com', password: 'password123', department: '', graduationYear: 2027, skills: 'Java, SQL' });
});

test('registration validation rejects malformed email and weak password', () => {
  assert.match(validateRegistrationInput({ name: 'Priya', email: 'bad-email', password: 'password123' }).error, /email/);
  assert.match(validateRegistrationInput({ name: 'Priya', email: 'p@example.com', password: 'short' }).error, /Password/);
});

test('profile validation enforces field lengths and graduation year', () => {
  assert.match(validateProfileInput({ name: 'P', graduationYear: 2027 }).error, /Name/);
  assert.match(validateProfileInput({ name: 'Priya', graduationYear: 1800 }).error, /Graduation year/);
  assert.match(validateProfileInput({ name: 'Priya', skills: 'x'.repeat(501) }).error, /Skills/);
});

test('profile validation accepts a complete profile update', () => {
  const result = validateProfileInput({ name: 'Priya', department: 'IT', graduationYear: 2027, skills: 'Java' });
  assert.equal(result.value.name, 'Priya');
});
