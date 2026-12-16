const CHANNELS = Object.freeze(["in_app", "email"]);
const PRIORITIES = Object.freeze(["low", "normal", "high"]);
function parseDueAt(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new Error("valid dueAt required");
  return date;
}
function buildReminder({ applicationId, dueAt, channel = "in_app", message = "Follow up on your application", priority = "normal" } = {}) {
  const id = String(applicationId ?? "").trim();
  if (!id) throw new Error("applicationId required");
  if (!CHANNELS.includes(channel)) throw new Error("invalid channel");
  if (!PRIORITIES.includes(priority)) throw new Error("invalid priority");
  const text = String(message ?? "").trim();
  if (!text) throw new Error("message required");
  if (text.length > 500) throw new Error("message must be 500 characters or fewer");
  return {
    applicationId: id,
    dueAt: parseDueAt(dueAt).toISOString(),
    channel,
    priority,
    message: text,
    status: "pending",
    createdAt: new Date().toISOString()
  };
}
function isReminderDue(reminder, now = new Date()) {
  if (reminder.status !== "pending") return false;
  return parseDueAt(reminder.dueAt).getTime() <= new Date(now).getTime();
}
function markReminder(reminder, status, now = new Date()) {
  if (!["sent", "dismissed", "snoozed"].includes(status)) throw new Error("invalid reminder status");
  if (reminder.status !== "pending") throw new Error("only pending reminders can be updated");
  return { ...reminder, status, updatedAt: new Date(now).toISOString() };
}
module.exports = { CHANNELS, PRIORITIES, buildReminder, isReminderDue, markReminder };
