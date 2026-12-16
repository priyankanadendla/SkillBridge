const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scoreInterview } = require('../src/services/interviewFeedback');
test('calculates weighted interview score', () => assert.equal(scoreInterview({ technical: 5, communication: 5, problemSolving: 5, confidence: 5 }).weightedScore, 100));
test('rejects scores outside the rubric scale', () => assert.throws(() => scoreInterview({ technical: 6, communication: 3, problemSolving: 3, confidence: 3 }), RangeError));
test('assigns a recommendation', () => assert.equal(scoreInterview({ technical: 1, communication: 1, problemSolving: 1, confidence: 1 }).recommendation, 'needs-improvement'));
