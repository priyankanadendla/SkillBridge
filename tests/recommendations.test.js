const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeSkills, recommendOpportunities } = require('../src/services/recommendations');

test('normalizeSkills trims, lowercases and removes empty entries', () => {
  assert.deepEqual(normalizeSkills(' Java, SQL; React \\nPython '), ['java','sql','react','python']);
});

test('recommendOpportunities ranks by skill overlap and reports matched skills', () => {
  const results = recommendOpportunities('Java, SQL, React', [
    { id: 1, title: 'Frontend Intern', skills: 'React, CSS' },
    { id: 2, title: 'Backend Engineer', skills: 'Java, SQL' },
    { id: 3, title: 'Designer', skills: 'Figma' }
  ]);
  assert.equal(results[0].id, 2);
  assert.equal(results[0].matchScore, 100);
  assert.deepEqual(results[0].matchedSkills, ['java','sql']);
  assert.equal(results.length, 2);
});

test('recommendOpportunities returns no results for an empty skill profile', () => {
  assert.deepEqual(recommendOpportunities('', [{ id: 1, skills: 'Java' }]), []);
});
