function buildApplicationTimeline(events = []) {
  return events.filter((event) => event && event.type && event.at && !Number.isNaN(Date.parse(event.at)))
    .map((event, index) => ({ ...event, _index: index, timestamp: Date.parse(event.at) }))
    .sort((a, b) => a.timestamp - b.timestamp || a._index - b._index)
    .map(({ _index, timestamp, ...event }) => ({ ...event, timestamp }));
}
function latestApplicationEvent(events = []) { return buildApplicationTimeline(events).at(-1) || null; }
module.exports = { buildApplicationTimeline, latestApplicationEvent };