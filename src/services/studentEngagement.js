function safeCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}
function calculateEngagement({ logins = 0, applications = 0, profileViews = 0, daysSinceLastActive = Infinity } = {}) {
  const activity = safeCount(logins) * 2 + safeCount(applications) * 5 + safeCount(profileViews);
  const days = Number(daysSinceLastActive);
  const recency = days <= 7 ? 20 : days <= 30 ? 10 : 0;
  const score = Math.min(100, Math.round(activity + recency));
  const level = score >= 70 ? "high" : score >= 30 ? "medium" : "low";
  return { score, level, needsOutreach: score < 30 || !Number.isFinite(days) || days > 30,
    activityScore: Math.min(80, Math.round(activity)), recencyScore: recency,
    recommendations: score < 30 ? ["Send a placement check-in", "Share one relevant opportunity"] :
      score < 70 ? ["Encourage profile completion", "Suggest interview practice"] : ["Share advanced opportunities"] };
}
function segmentStudents(students = []) {
  return students.map(student => ({ ...student, engagement: calculateEngagement(student.activity || {}) }))
    .sort((a, b) => a.engagement.score - b.engagement.score);
}
module.exports = { calculateEngagement, segmentStudents, safeCount };
