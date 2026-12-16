const LEVEL_ORDER = Object.freeze(["beginner", "intermediate", "advanced"]);
function normalizeLearningItem(item, index) {
  const title = String(item.title || "").trim();
  const skill = String(item.skill || "").trim().toLowerCase();
  const hours = Number(item.hours);
  const level = String(item.level || "beginner").toLowerCase();
  if (!title || !skill) throw new Error("Each learning item requires a title and skill.");
  if (!Number.isFinite(hours) || hours <= 0 || hours > 200) throw new RangeError("Learning hours must be between 0 and 200.");
  if (!LEVEL_ORDER.includes(level)) throw new Error("Unsupported learning level.");
  return { id: String(item.id ?? index + 1), title, skill, hours, level,
    prerequisites: Array.isArray(item.prerequisites) ? item.prerequisites.map(String) : [] };
}
function validateDependencies(items) {
  const ids = new Set(items.map(item => item.id));
  for (const item of items) {
    for (const prerequisite of item.prerequisites) {
      if (!ids.has(prerequisite)) throw new Error("Unknown prerequisite: " + prerequisite);
      if (prerequisite === item.id) throw new Error("A learning task cannot depend on itself.");
    }
  }
}
function topologicalOrder(items) {
  const byId = new Map(items.map(item => [item.id, item]));
  const visiting = new Set(), visited = new Set(), ordered = [];
  function visit(id) {
    if (visiting.has(id)) throw new Error("Learning plan contains a dependency cycle.");
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id).prerequisites) visit(dependency);
    visiting.delete(id);
    visited.add(id);
    ordered.push(byId.get(id));
  }
  items.forEach(item => visit(item.id));
  return ordered;
}
function buildCareerRoadmap(items = [], { hoursPerWeek = 6, startDate = new Date() } = {}) {
  if (!Array.isArray(items)) throw new TypeError("Learning items must be an array.");
  const tasks = items.map(normalizeLearningItem);
  validateDependencies(tasks);
  const ordered = topologicalOrder(tasks);
  const weeklyCapacity = Number(hoursPerWeek);
  if (!Number.isFinite(weeklyCapacity) || weeklyCapacity <= 0 || weeklyCapacity > 80) throw new RangeError("hoursPerWeek must be between 1 and 80.");
  const start = new Date(startDate);
  if (!Number.isFinite(start.getTime())) throw new Error("A valid start date is required.");
  let week = 1, usedHours = 0;
  const scheduled = ordered.map((task, index) => {
    if (usedHours + task.hours > weeklyCapacity) { week += 1; usedHours = 0; }
    usedHours += task.hours;
    return { ...task, sequence: index + 1, week, status: "not_started" };
  });
  const endDate = new Date(start.getTime() + Math.max(0, week - 1) * 7 * 86400000);
  return { tasks: scheduled, totalTasks: scheduled.length,
    totalHours: scheduled.reduce((sum, task) => sum + task.hours, 0),
    estimatedWeeks: scheduled.length ? week : 0,
    startDate: start.toISOString().slice(0, 10), estimatedEndDate: endDate.toISOString().slice(0, 10) };
}
module.exports = { buildCareerRoadmap, normalizeLearningItem, validateDependencies, topologicalOrder };
