function normalizeGoal(goal = {}, index = 0) {
  const target = Number(goal.target);
  const current = Number(goal.current);
  if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(current) || current < 0) {
    throw new RangeError("Goal target and progress must be valid non-negative numbers");
  }
  const title = String(goal.title || "").trim();
  if (!title) throw new Error("goal title is required");
  const progress = Math.min(100, Math.round(current / target * 100));
  return { id: goal.id ?? index + 1, title, target, current, progress,
    complete: current >= target, remaining: Math.max(0, target - current) };
}
function evaluateGoals(goals = []) {
  if (!Array.isArray(goals)) throw new TypeError("goals must be an array");
  const items = goals.map(normalizeGoal);
  const completed = items.filter(item => item.complete).length;
  return { goals: items, total: items.length, completed,
    active: items.length - completed,
    overallProgress: items.length ? Math.round(items.reduce((sum, item) => sum + item.progress, 0) / items.length) : 0,
    remainingWork: items.reduce((sum, item) => sum + item.remaining, 0) };
}
function sortGoalsByPriority(goals = []) {
  return [...goals].sort((a, b) => Number(b.progress) - Number(a.progress));
}
module.exports = { evaluateGoals, normalizeGoal, sortGoalsByPriority };
