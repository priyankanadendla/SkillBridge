const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildMonthlyApplicationTrend, summarizeTrend } = require("../src/services/applicationTrend");
test("groups applications by UTC month", () => {
  const rows=buildMonthlyApplicationTrend([{created_at:"2026-01-01",status:"Selected"},{created_at:"2026-01-15",status:"Applied"},{created_at:"2026-02-01",status:"Rejected"}]);
  assert.equal(rows.length,2);
  assert.equal(rows[0].total,2);
  assert.equal(rows[0].selectedRate,50);
});
test("ignores records with invalid timestamps", () => assert.equal(buildMonthlyApplicationTrend([{created_at:"bad"}]).length,0));
test("reports month-over-month volume changes", () => {
  const rows=buildMonthlyApplicationTrend([{created_at:"2026-01-01"},{created_at:"2026-02-01"},{created_at:"2026-02-02"}]);
  assert.equal(rows[1].previousMonthChange,1);
});
test("summarizes a monthly trend", () => assert.equal(summarizeTrend([{total:4,selected:2},{total:2,selected:1}]).overallSelectionRate,50));
