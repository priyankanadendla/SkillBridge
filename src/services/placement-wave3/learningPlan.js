const VALID_STATUSES = new Set(["not_started", "in_progress", "completed"]);
function cleanText(value, field) {
  const result = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!result) throw new Error(field + " is required");
  if (result.length > 180) throw new Error(field + " is too long");
  return result;
}
function normalizeTask(item, index, seenIds) {
  const title = cleanText(item.title, "task title");
  const hours = Number(item.estimatedHours ?? 0);
  if (!Number.isFinite(hours) || hours < 0 || hours > 500) {
    throw new Error("estimatedHours must be between 0 and 500");
  }
  const id = String(item.id ?? index + 1).trim();
  if (!id || seenIds.has(id)) throw new Error("task ids must be unique and non-empty");
  seenIds.add(id);
  const status = String(item.status || "not_started");
  if (!VALID_STATUSES.has(status)) throw new Error("unsupported task status");
  const dueDate = item.dueDate ? new Date(item.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) throw new Error("invalid task due date");
  return { id, title, estimatedHours: hours, status, dueDate: dueDate?.toISOString() ?? null };
}
function summarizeTasks(tasks) {
  const summary = { total: tasks.length, completed: 0, inProgress: 0, remaining: 0, estimatedHours: 0 };
  for (const task of tasks) {
    summary.estimatedHours += task.estimatedHours;
    if (task.status === "completed") summary.completed += 1;
    else if (task.status === "in_progress") summary.inProgress += 1;
    else summary.remaining += 1;
  }
  summary.completionPercent = summary.total ? Math.round(summary.completed / summary.total * 100) : 0;
  return summary;
}
function createLearningPlan({ studentId, goal, items = [] } = {}) {
  const owner = cleanText(studentId, "studentId");
  const target = cleanText(goal, "goal");
  if (!Array.isArray(items)) throw new Error("items must be an array");
  const seenIds = new Set();
  const tasks = items.map((item, index) => normalizeTask(item || {}, index, seenIds));
  return {
    studentId: owner,
    goal: target,
    tasks,
    summary: summarizeTasks(tasks),
    totalEstimatedHours: tasks.reduce((sum, task) => sum + task.estimatedHours, 0)
  };
}
function updateTaskStatus(plan, taskId, nextStatus) {
  if (!plan || !Array.isArray(plan.tasks)) throw new Error("valid learning plan required");
  if (!VALID_STATUSES.has(nextStatus)) throw new Error("unsupported task status");
  const index = plan.tasks.findIndex(task => task.id === String(taskId));
  if (index < 0) throw new Error("task not found");
  const tasks = plan.tasks.map((task, position) =>
    position === index ? { ...task, status: nextStatus } : task
  );
  return { ...plan, tasks, summary: summarizeTasks(tasks) };
}
module.exports = { createLearningPlan, summarizeTasks, updateTaskStatus, VALID_STATUSES };
