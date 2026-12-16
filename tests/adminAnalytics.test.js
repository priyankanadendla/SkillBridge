const test = require('node:test');
const assert = require('node:assert/strict');
const { buildAnalyticsSnapshot } = require('../src/services/adminAnalytics');

test('buildAnalyticsSnapshot normalizes totals and groups', () => {
  assert.deepEqual(buildAnalyticsSnapshot({
    users: '12', opportunities: 5, applications: '21',
    statuses: [{ status: 'Applied', count: '12' }, { status: 'Selected', count: 3 }],
    opportunityTypes: [{ type: 'Internship', count: 4 }],
    monthlyApplications: [{ month: '2026-12', count: '7' }]
  }), {
    totals: { users: 12, opportunities: 5, applications: 21 },
    applicationsByStatus: [{ status: 'Applied', count: 12 }, { status: 'Selected', count: 3 }],
    opportunitiesByType: [{ type: 'Internship', count: 4 }],
    monthlyApplications: [{ month: '2026-12', count: 7 }]
  });
});

test('buildAnalyticsSnapshot handles empty query results', () => {
  assert.deepEqual(buildAnalyticsSnapshot({ users: 0, opportunities: 0, applications: 0, statuses: [], opportunityTypes: [], monthlyApplications: [] }), {
    totals: { users: 0, opportunities: 0, applications: 0 },
    applicationsByStatus: [], opportunitiesByType: [], monthlyApplications: []
  });
});
