const TOPICS = Object.freeze([
  "company-research", "role-fundamentals", "project-explanation",
  "behavioral-examples", "questions-for-interviewer"
]);
const TOPIC_GUIDANCE = Object.freeze({
  "company-research": "Review the company's products, customers and recent updates.",
  "role-fundamentals": "Revise the core skills and tools listed in the role description.",
  "project-explanation": "Prepare a clear explanation of your contribution and technical choices.",
  "behavioral-examples": "Prepare examples that show teamwork, learning and problem solving.",
  "questions-for-interviewer": "Write two thoughtful questions about the team and role."
});
function buildPreparationPlan(role = "", completed = []) {
  const done = new Set(Array.isArray(completed) ? completed : []);
  const tasks = TOPICS.map((topic, index) => ({
    topic, order: index + 1, complete: done.has(topic), guidance: TOPIC_GUIDANCE[topic]
  }));
  const completedCount = tasks.filter(item => item.complete).length;
  return { role: String(role).trim(), tasks, completed: completedCount,
    remaining: tasks.filter(item => !item.complete).map(item => item.topic),
    completionPercent: Math.round(completedCount / TOPICS.length * 100),
    nextTask: tasks.find(item => !item.complete)?.topic || null };
}
module.exports = { TOPICS, TOPIC_GUIDANCE, buildPreparationPlan };
