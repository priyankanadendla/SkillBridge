function normalizeEvent(event, index) {
  if (!event || typeof event !== "object") return null;
  const title = String(event.title ?? "").trim();
  const timestamp = Date.parse(event.startAt);
  if (!title || !Number.isFinite(timestamp)) return null;
  const endTimestamp = event.endAt ? Date.parse(event.endAt) : null;
  if (endTimestamp !== null && (!Number.isFinite(endTimestamp) || endTimestamp < timestamp)) return null;
  return { ...event, title, timestamp, endTimestamp, _index: index };
}
function buildPlacementCalendar(events = [], options = {}) {
  if (!Array.isArray(events)) throw new TypeError("events must be an array");
  const rows = events.map(normalizeEvent).filter(Boolean);
  const from = options.from ? Date.parse(options.from) : -Infinity;
  const to = options.to ? Date.parse(options.to) : Infinity;
  return rows.filter(item => item.timestamp >= from && item.timestamp <= to)
    .sort((a, b) => a.timestamp - b.timestamp || a._index - b._index)
    .map(({ _index, endTimestamp, timestamp, ...event }) => ({
      ...event, timestamp, ...(endTimestamp === null ? {} : { endTimestamp })
    }));
}
function eventsForDate(events, date) {
  const key = String(date).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return [];
  return buildPlacementCalendar(events).filter(event =>
    new Date(event.timestamp).toISOString().slice(0, 10) === key
  );
}
function groupEventsByDate(events = []) {
  return buildPlacementCalendar(events).reduce((groups, event) => {
    const day = new Date(event.timestamp).toISOString().slice(0, 10);
    (groups[day] ||= []).push(event);
    return groups;
  }, {});
}
module.exports = { buildPlacementCalendar, eventsForDate, groupEventsByDate, normalizeEvent };
