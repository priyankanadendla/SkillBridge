function recommendation(key, title, detail, priority, action) {
  return { key, title, detail, priority, action };
}
function buildStudentRecommendations({ readiness = {}, skillGaps = [], resumeScore = 0, goals = [], tasks = [] } = {}) {
  const items = [];
  for (const action of readiness.nextActions || []) {
    items.push(recommendation("readiness:" + action.key, action.label, "Complete this readiness checkpoint.", action.weight, action.action));
  }
  for (const gap of skillGaps.slice(0, 5)) {
    items.push(recommendation("skill:" + gap.skill, "Improve " + gap.skill,
      "This skill appears in " + gap.rolesDemanding + " target roles.", gap.rolesDemanding * 2, "learning"));
  }
  if (resumeScore < 70) items.push(recommendation("resume:review", "Review your resume",
    "Add measurable project outcomes and relevant skills.", 12, "resume"));
  const overdueTasks = tasks.filter(task => task.status !== "completed" && task.due_date && task.due_date < new Date().toISOString().slice(0, 10));
  if (overdueTasks.length) items.push(recommendation("tasks:overdue", "Review overdue learning tasks",
    overdueTasks.length + " tasks are past their due date.", 15, "learning"));
  const activeGoals = goals.filter(goal => goal.status === "active");
  if (!activeGoals.length) items.push(recommendation("goals:create", "Set a measurable career goal",
    "A target role and date make your preparation easier to track.", 10, "goals"));
  const unique = [...new Map(items.map(item => [item.key, item])).values()];
  return unique.sort((a, b) => b.priority - a.priority).slice(0, 8);
}
module.exports = { buildStudentRecommendations, recommendation };
