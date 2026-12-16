const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluate, summarizeAttendance } = require("../../src/services/placement-wave3/driveAttendance");
test("checks registration and required attendance", () => {
  const result = evaluate({ registered: true, attendedSessions: 2, requiredSessions: 2, totalSessions: 3 });
  assert.equal(result.eligible, true);
  assert.equal(result.attendancePercent, 67);
  assert.equal(result.sessionsRemaining, 0);
});
test("unregistered students remain ineligible", () => {
  assert.equal(evaluate({ registered: false, attendedSessions: 3, requiredSessions: 3 }).eligible, false);
});
test("rejects negative, fractional and impossible attendance", () => {
  assert.throws(() => evaluate({ attendedSessions: 4, requiredSessions: 2 }));
  assert.throws(() => evaluate({ attendedSessions: -1, requiredSessions: 2 }));
  assert.throws(() => evaluate({ attendedSessions: 1.5, requiredSessions: 2 }));
});
test("summarizes attendance across a cohort", () => {
  const result = summarizeAttendance([{ registered: true, attendedSessions: 2, requiredSessions: 2 }, { registered: false }]);
  assert.equal(result.students, 2);
  assert.equal(result.eligible, 1);
});
