function normalizeEvent(event, index) {
  if (!event || !event.type || !event.at || !Number.isFinite(Date.parse(event.at))) return null;
  return { ...event, _index: index, timestamp: Date.parse(event.at) };
}
function buildApplicationTimeline(events = []) {
  if (!Array.isArray(events)) throw new TypeError("events must be an array");
  return events.map(normalizeEvent).filter(Boolean)
    .sort((a, b) => a.timestamp - b.timestamp || a._index - b._index)
    .map(({ _index, timestamp, ...event }) => ({ ...event, timestamp }));
}
function latestApplicationEvent(events = []) {
  return buildApplicationTimeline(events).at(-1) || null;
}
function summarizeTimeline(events = []) {
  const timeline = buildApplicationTimeline(events);
  return { totalEvents: timeline.length, firstEvent: timeline[0] || null,
    latestEvent: timeline.at(-1) || null,
    statusChanges: timeline.filter(event => event.type === "status_changed").length };
}
module.exports = { buildApplicationTimeline, latestApplicationEvent, summarizeTimeline };
