const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildPlacementCalendar, eventsForDate, groupEventsByDate } = require("../src/services/placementCalendar");
test("sorts events by start time", () => assert.deepEqual(buildPlacementCalendar([{ title: "B", startAt: "2026-02-01" }, { title: "A", startAt: "2026-01-01" }]).map(x => x.title), ["A", "B"]));
test("filters events by UTC date", () => assert.equal(eventsForDate([{ title: "A", startAt: "2026-01-01T12:00:00Z" }], "2026-01-01").length, 1));
test("ignores invalid calendar entries", () => assert.equal(buildPlacementCalendar([{ title: "bad", startAt: "invalid" }]).length, 0));
test("filters calendar events by time range", () => assert.equal(buildPlacementCalendar([{ title: "A", startAt: "2026-01-01" }, { title: "B", startAt: "2026-02-01" }], { from: "2026-01-15" }).length, 1));
test("groups events by UTC day", () => assert.equal(groupEventsByDate([{ title: "A", startAt: "2026-01-01T12:00:00Z" }])["2026-01-01"].length, 1));
