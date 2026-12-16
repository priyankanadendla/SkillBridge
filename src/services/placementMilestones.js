const MILESTONES = Object.freeze(['profile-complete', 'resume-ready', 'skills-reviewed', 'applications-started', 'interview-ready', 'offer-received']);
function summarizeMilestones(completed = []) {
  const done = new Set(completed);
  const knownCompleted = MILESTONES.filter((item) => done.has(item));
  const pending = MILESTONES.filter((item) => !done.has(item));
  return { completed: knownCompleted, pending, progress: Math.round(knownCompleted.length / MILESTONES.length * 100), next: pending[0] || null, isComplete: pending.length === 0 };
}
function canAdvanceMilestone(current, next) {
  const currentIndex = MILESTONES.indexOf(current);
  return currentIndex >= 0 && MILESTONES[currentIndex + 1] === next;
}
module.exports = { MILESTONES, summarizeMilestones, canAdvanceMilestone };
