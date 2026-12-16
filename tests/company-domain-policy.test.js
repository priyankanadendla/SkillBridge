const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeDomain, isAllowedCompanyEmail } = require('../src/services/companyDomainPolicy');
test('normalizes website domains', () => assert.equal(normalizeDomain('https://www.Example.com/jobs'), 'example.com'));
test('allows exact and subdomains', () => { assert.equal(isAllowedCompanyEmail('hr@careers.example.com', ['example.com']), true); assert.equal(isAllowedCompanyEmail('hr@example.org', ['example.com']), false); });
test('rejects malformed email addresses', () => assert.equal(isAllowedCompanyEmail('not-an-email', ['example.com']), false));
