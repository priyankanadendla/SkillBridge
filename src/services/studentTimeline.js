const EVENT_TYPES = new Set(["profile_updated", "application_submitted", "status_changed", "goal_created", "task_completed", "interview_practiced", "document_reviewed"]);
function normalizeEvent(event, index) {
  const timestamp = Date.parse(event?.at);
  const type = String(event?.type || "").trim();
  if (!Number.isFinite(timestamp) || !EVENT_TYPES.has(type)) return null;
  return { id: event.id ?? index + 1, type, at: new Date(timestamp).toISOString(),
    title: String(event.title || type.replaceAll("_", " ")).slice(0, 140),
    detail: String(event.detail || "").slice(0, 500) };
}
function buildStudentTimeline(events = [], options = {}) {
  if (!Array.isArray(events)) throw new TypeError("Timeline events must be an array.");
  const rows = events.map(normalizeEvent).filter(Boolean)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const limit = Number.isInteger(options.limit) ? Math.max(1, Math.min(100, options.limit)) : 50;
  return rows.slice(0, limit);
}
function groupTimelineByDate(events = []) {
  return buildStudentTimeline(events, { limit: 100 }).reduce((groups, event) => {
    const day = event.at.slice(0, 10);
    (groups[day] ||= []).push(event);
    return groups;
  }, {});
}
module.exports = { EVENT_TYPES, normalizeEvent, buildStudentTimeline, groupTimelineByDate };
