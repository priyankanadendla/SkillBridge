const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateApplicationSla, summarizeSla } = require("../src/services/applicationSla");
test("flags overdue unreviewed applications", () => assert.equal(evaluateApplicationSla({ createdAt: "2026-01-01T00:00:00Z" }, "2026-01-05T00:00:00Z").overdue, true));
test("does not flag reviewed applications", () => assert.equal(evaluateApplicationSla({ createdAt: "2026-01-01", reviewedAt: "2026-01-02" }, "2026-01-05").overdue, false));
test("reports remaining review time", () => assert.equal(evaluateApplicationSla({ createdAt: "2026-01-01T00:00:00Z" }, "2026-01-02T00:00:00Z").remainingHours, 48));
test("summarizes resolved and overdue cases", () => {
  const result = summarizeSla([{ id: 1, createdAt: "2026-01-01" }, { id: 2, createdAt: "2026-01-01", reviewedAt: "2026-01-02" }], "2026-01-05");
  assert.equal(result.total, 2);
  assert.equal(result.resolved, 1);
  assert.equal(result.overdue, 1);
});
