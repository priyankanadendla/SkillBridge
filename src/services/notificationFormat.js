const TEMPLATES = Object.freeze({
  "Under Review": "Your application is now under review.",
  Shortlisted: "Good news! You have been shortlisted.",
  Rejected: "Your application was not selected this time.",
  Selected: "Congratulations! You have been selected."
});
function formatStatusNotification({ status, opportunityTitle = "the opportunity", applicationId } = {}) {
  const message = TEMPLATES[status];
  if (!message) return null;
  const title = String(opportunityTitle).trim().slice(0, 160) || "the opportunity";
  return { title: "Application update: " + status, message: message + " Position: " + title + ".",
    category: "application", status, applicationId: applicationId ?? null };
}
function formatReminderNotification({ title, dueAt, context = "" } = {}) {
  const label = String(title || "").trim(), date = new Date(dueAt);
  if (!label || !dueAt || Number.isNaN(date.getTime())) return null;
  return { title: "Reminder: " + label.slice(0, 120),
    message: String(context).trim().slice(0, 300) || "You have an upcoming career task.",
    category: "reminder", dueAt: date.toISOString() };
}
module.exports = { formatStatusNotification, formatReminderNotification, TEMPLATES };
