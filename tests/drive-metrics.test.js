const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateDriveMetrics, countByStatus } = require("../src/services/driveMetrics");
test("calculates drive capacity and selection rates", () => {
  const result=calculateDriveMetrics({id:2,capacity:10},[{status:"Selected"},{status:"Applied"}],[{status:"present"}]);
  assert.equal(result.seatsRemaining,8);
  assert.equal(result.selectionRate,50);
  assert.equal(result.attendancePercent,50);
});
test("handles zero capacity", () => assert.equal(calculateDriveMetrics({capacity:0},[]).capacityPercent,0));
test("counts statuses case-insensitively", () => assert.equal(countByStatus([{status:"Applied"},{status:"Applied"}]).applied,2));
test("rejects invalid collection types", () => assert.throws(()=>calculateDriveMetrics({}, {}, []),/arrays/));
