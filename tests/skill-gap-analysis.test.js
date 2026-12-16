const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeSkills, analyzeSkillGap } = require('../src/services/skillGapAnalysis');
test('normalizes, trims and deduplicates skills', () => assert.deepEqual(normalizeSkills([' Java ', 'java', '', null, 'SQL']), ['java', 'sql']));
test('reports matched and missing skills with percentage', () => assert.deepEqual(analyzeSkillGap(['Java'], ['Java', 'SQL']), { matched: ['java'], missing: ['sql'], matchCount: 1, requiredCount: 2, matchPercent: 50 }));
test('empty requirements produce zero percent', () => assert.equal(analyzeSkillGap(['Java'], []).matchPercent, 0));
