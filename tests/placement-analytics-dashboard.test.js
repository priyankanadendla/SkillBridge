const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculatePlacementStatistics, normalizeStatus, percentage } = require('../src/services/placementStatistics');

test('aggregates application totals and status rates', () => {
  const result = calculatePlacementStatistics([
    { user_id: 1, status: 'Selected', company: 'Northstar', applied_at: '2026-11-03' },
    { user_id: 2, status: 'Rejected', company: 'Northstar', applied_at: '2026-11-14' },
    { user_id: 1, status: 'Under Review', company: 'Bright Labs', applied_at: '2026-12-02' }
  ], [{ id: 1 }, { id: 2 }]);

  assert.equal(result.totalApplications, 3);
  assert.equal(result.totalOpportunities, 2);
  assert.equal(result.totalStudents, 2);
  assert.equal(result.selected, 1);
  assert.equal(result.rejected, 1);
  assert.equal(result.pending, 1);
  assert.equal(result.selectionRate, 33.33);
  assert.equal(result.rejectionRate, 33.33);
});

test('builds chronological monthly and company summaries', () => {
  const result = calculatePlacementStatistics([
    { status: 'Applied', company: 'Zeta', applied_at: '2026-12-02' },
    { status: 'Selected', company: 'Alpha', applied_at: '2026-10-09' },
    { status: 'Applied', company: 'Zeta', applied_at: '2026-12-15' }
  ]);
  assert.deepEqual(result.byMonth, [
    { month: '2026-10', applications: 1 },
    { month: '2026-12', applications: 2 }
  ]);
  assert.equal(result.byCompany[0].company, 'Zeta');
  assert.equal(result.byCompany[0].applications, 2);
});

test('returns the busiest opportunities with selected counts', () => {
  const result = calculatePlacementStatistics([
    { opportunity_id: 4, title: 'Backend Intern', company: 'Northstar', type: 'Internship', status: 'Selected' },
    { opportunity_id: 4, title: 'Backend Intern', company: 'Northstar', type: 'Internship', status: 'Applied' },
    { opportunity_id: 5, title: 'QA Engineer', company: 'Bright Labs', type: 'Job', status: 'Applied' }
  ]);
  assert.equal(result.topOpportunities[0].title, 'Backend Intern');
  assert.equal(result.topOpportunities[0].applications, 2);
  assert.equal(result.topOpportunities[0].selected, 1);
});

test('handles empty input and invalid input safely', () => {
  const result = calculatePlacementStatistics(null, null);
  assert.equal(result.totalApplications, 0);
  assert.equal(result.selectionRate, 0);
  assert.deepEqual(result.byMonth, []);
  assert.equal(normalizeStatus('selected'), 'Selected');
  assert.equal(normalizeStatus('unexpected'), 'Applied');
  assert.equal(percentage(2, 0), 0);
});
