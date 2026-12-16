const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateCapacity, compareDriveCapacity } = require("../src/services/placementCapacity");
test("calculates remaining seats and ratios", () => {
  const result = calculateCapacity({ seats: 10, applications: 50, shortlisted: 12, offers: 4 });
  assert.equal(result.seatsRemaining, 6);
  assert.equal(result.applicationsPerSeat, 5);
  assert.equal(result.fillPercent, 40);
});
test("supports zero-seat drives", () => assert.equal(calculateCapacity({ seats: 0, applications: 3 }).applicationsPerSeat, null));
test("rejects impossible pipeline totals and invalid integers", () => {
  assert.throws(() => calculateCapacity({ seats: 2, applications: 1, shortlisted: 2 }), RangeError);
  assert.throws(() => calculateCapacity({ seats: 2.5, applications: 1 }), RangeError);
});
test("ranks drives by capacity utilization", () => {
  const rows = compareDriveCapacity([{ name: "A", seats: 10, applications: 10, offers: 2 }, { name: "B", seats: 4, applications: 10, shortlisted: 5, offers: 4 }]);
  assert.equal(rows[0].name, "B");
});
