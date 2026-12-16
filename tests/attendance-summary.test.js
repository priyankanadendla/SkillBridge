const { test } = require("node:test");
const assert = require("node:assert/strict");
const { summarizeAttendance, attendanceByStudent } = require("../src/services/attendanceSummary");
test("counts attendance statuses", () => assert.equal(summarizeAttendance([{ date: "2026-01-01", status: "present" }, { date: "2026-01-02", status: "late" }, { date: "2026-01-03", status: "absent" }]).attendancePercent, 67));
test("ignores unknown status rows", () => assert.equal(summarizeAttendance([{ date: "x", status: "unknown" }]).total, 0));
test("handles no attendance records", () => assert.equal(summarizeAttendance([]).attendancePercent, 0));
test("counts excused records separately", () => assert.equal(summarizeAttendance([{ date: "x", status: "excused" }]).counts.excused, 1));
test("groups records by student", () => assert.equal(attendanceByStudent([{ studentId: "s1" }, { studentId: "s1" }]).s1.length, 2));
