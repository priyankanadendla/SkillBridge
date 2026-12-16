const { assessReadiness } = require("./careerCenter");
const { summarizeTasks } = require("./careerCenter");
function safeArray(value) {
  return Array.isArray(value) ? value : [];
}
function buildStudentProgressReport(input = {}) {
  const profile = input.profile || {};
  const applications = safeArray(input.applications);
  const goals = safeArray(input.goals);
  const tasks = safeArray(input.tasks);
  const sessions = safeArray(input.sessions);
  const readiness = assessReadiness(profile, {
    ...(input.activity || {}),
    applicationCount: applications.length,
    goalCount: goals.filter(goal => goal.status === "active").length,
    practiceCount: sessions.length
  });
  const selected = applications.filter(item => item.status === "Selected").length;
  const activeGoals = goals.filter(goal => goal.status === "active");
  const completedGoals = goals.filter(goal => goal.status === "completed");
  const taskSummary = summarizeTasks(tasks);
  const averagePracticeScore = sessions.length
    ? Math.round(sessions.reduce((sum, item) => sum + Number(item.score || 0), 0) / sessions.length * 100) / 100
    : 0;
  return {
    studentId: profile.id ?? null,
    readiness,
    applications: { total: applications.length, selected, active: applications.length - selected },
    goals: { total: goals.length, active: activeGoals.length, completed: completedGoals.length },
    learning: taskSummary,
    interviewPractice: { sessions: sessions.length, averageScore: averagePracticeScore },
    generatedAt: new Date().toISOString()
  };
}
module.exports = { buildStudentProgressReport, safeArray };
