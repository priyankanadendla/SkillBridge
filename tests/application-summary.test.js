const { test } = require("node:test");
const assert = require("node:assert/strict");
const { summarizeApplications, groupApplicationsByStatus } = require("../src/services/applicationSummary");
test("aggregates statuses and rates", () => {
  const result = summarizeApplications([{ status: "Selected" }, { status: "Rejected" }, { status: "Applied" }]);
  assert.equal(result.total, 3);
  assert.equal(result.selectedRate, 33);
  assert.equal(result.decisionRate, 67);
});
test("handles empty data", () => assert.equal(summarizeApplications([]).selectedRate, 0));
test("preserves unknown status counts and pending totals", () => {
  const result = summarizeApplications([{ status: "Applied" }, { status: "On Hold" }]);
  assert.equal(result.unknownStatuses["On Hold"], 1);
  assert.equal(result.pending, 1);
});
test("groups records by normalized workflow status", () => assert.equal(groupApplicationsByStatus([{ status: "Selected" }]).Selected.length, 1));
