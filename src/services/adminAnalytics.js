function buildAnalyticsSnapshot({ users, opportunities, applications, statuses, opportunityTypes, monthlyApplications }) {
  return {
    totals: {
      users: Number(users) || 0,
      opportunities: Number(opportunities) || 0,
      applications: Number(applications) || 0
    },
    applicationsByStatus: statuses.map(row => ({ status: row.status, count: Number(row.count) || 0 })),
    opportunitiesByType: opportunityTypes.map(row => ({ type: row.type, count: Number(row.count) || 0 })),
    monthlyApplications: monthlyApplications.map(row => ({ month: row.month, count: Number(row.count) || 0 }))
  };
}

function getAdminAnalytics(db) {
  const totals = {
    users: db.prepare('SELECT COUNT(*) AS count FROM users WHERE role = ?').get('student').count,
    opportunities: db.prepare('SELECT COUNT(*) AS count FROM opportunities').get().count,
    applications: db.prepare('SELECT COUNT(*) AS count FROM applications').get().count
  };
  const statuses = db.prepare('SELECT status, COUNT(*) AS count FROM applications GROUP BY status ORDER BY count DESC').all();
  const opportunityTypes = db.prepare('SELECT type, COUNT(*) AS count FROM opportunities GROUP BY type ORDER BY count DESC').all();
  const monthlyApplications = db.prepare(`SELECT strftime('%Y-%m', applied_at) AS month, COUNT(*) AS count
    FROM applications WHERE applied_at >= datetime('now', '-6 months')
    GROUP BY strftime('%Y-%m', applied_at) ORDER BY month ASC`).all();
  return buildAnalyticsSnapshot({ ...totals, statuses, opportunityTypes, monthlyApplications });
}

module.exports = { buildAnalyticsSnapshot, getAdminAnalytics };
