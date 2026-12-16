const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildApplicationTimeline, latestApplicationEvent, summarizeTimeline } = require("../src/services/applicationTimeline");
test("sorts valid events and ignores invalid ones", () => assert.deepEqual(buildApplicationTimeline([{ type: "offer", at: "2026-02-02" }, { type: "applied", at: "2026-01-01" }, { type: "bad", at: "x" }]).map(x => x.type), ["applied", "offer"]));
test("returns latest event", () => assert.equal(latestApplicationEvent([{ type: "a", at: "2026-01-01" }, { type: "b", at: "2026-02-01" }]).type, "b"));
test("handles empty history", () => assert.equal(latestApplicationEvent([]), null));
test("summarizes status changes", () => assert.equal(summarizeTimeline([{ type: "status_changed", at: "2026-01-01" }]).statusChanges, 1));
test("rejects non-array history", () => assert.throws(() => buildApplicationTimeline({}), /array/));
