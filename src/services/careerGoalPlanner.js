function parseTargetDate(value) {
  const text = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error("A valid target date is required.");
  const date = new Date(text + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== text) throw new Error("Target date is invalid.");
  return date;
}
function buildGoalMilestones(goal = {}, steps = []) {
  const target = parseTargetDate(goal.targetDate || goal.target_date);
  const title = String(goal.title || "").trim();
  if (!title) throw new Error("Goal title is required.");
  if (!Array.isArray(steps)) throw new TypeError("Goal steps must be an array.");
  const uniqueSteps = [...new Set(steps.map(step => String(step).trim()).filter(Boolean))];
  if (!uniqueSteps.length) throw new Error("At least one goal step is required.");
  const today = new Date();
  const remainingDays = Math.max(0, Math.ceil((target - today) / 86400000));
  return uniqueSteps.map((step, index) => {
    const progress = (index + 1) / uniqueSteps.length;
    const due = new Date(today.getTime() + remainingDays * progress * 86400000);
    return { id: index + 1, title: step, order: index + 1,
      dueDate: due.toISOString().slice(0, 10), status: "not_started" };
  });
}
function summarizeGoalMilestones(milestones = []) {
  const completed = milestones.filter(item => item.status === "completed").length;
  return { total: milestones.length, completed, remaining: milestones.length - completed,
    progressPercent: milestones.length ? Math.round(completed / milestones.length * 100) : 0 };
}
module.exports = { buildGoalMilestones, summarizeGoalMilestones, parseTargetDate };
