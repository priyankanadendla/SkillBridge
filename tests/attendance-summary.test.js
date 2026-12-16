const {test}=require('node:test');const a=require('node:assert/strict');const {summarizeAttendance}=require('../src/services/attendanceSummary');
test('counts attendance statuses',()=>a.equal(summarizeAttendance([{date:'2026-01-01',status:'present'},{date:'2026-01-02',status:'late'},{date:'2026-01-03',status:'absent'}]).attendancePercent,67));
test('ignores unknown status rows',()=>a.equal(summarizeAttendance([{date:'x',status:'unknown'}]).total,0));
test('handles no attendance records',()=>a.equal(summarizeAttendance([]).attendancePercent,0));