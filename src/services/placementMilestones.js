const MILESTONES = Object.freeze([
  "profile-complete", "resume-ready", "skills-reviewed",
  "applications-started", "interview-ready", "offer-received"
]);
const MILESTONE_LABELS = Object.freeze({
  "profile-complete": "Complete profile", "resume-ready": "Prepare resume",
  "skills-reviewed": "Review skills", "applications-started": "Start applying",
  "interview-ready": "Prepare for interviews", "offer-received": "Receive an offer"
});
function summarizeMilestones(completed = []) {
  const done = new Set(completed);
  const knownCompleted = MILESTONES.filter(item => done.has(item));
  const pending = MILESTONES.filter(item => !done.has(item));
  return { completed: knownCompleted, pending,
    progress: Math.round(knownCompleted.length / MILESTONES.length * 100),
    next: pending[0] || null, nextLabel: pending[0] ? MILESTONE_LABELS[pending[0]] : null,
    isComplete: pending.length === 0,
    milestones: MILESTONES.map((key, index) => ({ key, label: MILESTONE_LABELS[key],
      order: index + 1, complete: done.has(key) })) };
}
function canAdvanceMilestone(current, next) {
  const currentIndex = MILESTONES.indexOf(current);
  return currentIndex >= 0 && MILESTONES[currentIndex + 1] === next;
}
function addMilestone(completed = [], next) {
  if (!MILESTONES.includes(next)) throw new Error("Unknown placement milestone");
  if (completed.includes(next)) return [...completed];
  const previous = MILESTONES[MILESTONES.indexOf(next) - 1];
  if (previous && !completed.includes(previous)) throw new Error("Milestones must be completed in order");
  return [...completed, next];
}
module.exports = { MILESTONES, MILESTONE_LABELS, summarizeMilestones, canAdvanceMilestone, addMilestone };
