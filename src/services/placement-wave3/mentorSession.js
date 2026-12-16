function cleanRequired(value, field, maxLength = 500) {
  const text = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!text) throw new Error(field + " required");
  if (text.length > maxLength) throw new Error(field + " is too long");
  return text;
}
function normalizeActionItems(items = []) {
  if (!Array.isArray(items)) throw new TypeError("actionItems must be an array");
  const normalized = items.map(item => cleanRequired(item, "action item", 180));
  return [...new Set(normalized)];
}
function build({ mentorId, studentId, heldAt, summary, actionItems = [] } = {}) {
  const mentor = cleanRequired(mentorId, "mentorId", 80);
  const student = cleanRequired(studentId, "studentId", 80);
  const date = new Date(heldAt);
  if (!heldAt || Number.isNaN(date.getTime())) throw new Error("valid heldAt required");
  return {
    mentorId: mentor,
    studentId: student,
    heldAt: date.toISOString(),
    summary: cleanRequired(summary, "summary", 2000),
    actionItems: normalizeActionItems(actionItems).map((title, index) => ({
      id: index + 1, title, completed: false
    })),
    completed: false,
    createdAt: new Date().toISOString()
  };
}
function completeAction(session, actionId) {
  if (!session || !Array.isArray(session.actionItems)) throw new Error("valid mentor session required");
  const exists = session.actionItems.some(item => item.id === Number(actionId));
  if (!exists) throw new Error("action item not found");
  const actionItems = session.actionItems.map(item =>
    item.id === Number(actionId) ? { ...item, completed: true } : item
  );
  return { ...session, actionItems, completed: actionItems.every(item => item.completed) };
}
module.exports = { build, completeAction, normalizeActionItems };
