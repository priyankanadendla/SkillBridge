const VALID_STATUSES = Object.freeze(["present", "absent", "late", "excused"]);
function normalizeRecord(record) {
  const status = String(record?.status || "").toLowerCase();
  return record && record.date && VALID_STATUSES.includes(status) ? { ...record, status } : null;
}
function summarizeAttendance(records = []) {
  if (!Array.isArray(records)) throw new TypeError("attendance records must be an array");
  const valid = records.map(normalizeRecord).filter(Boolean);
  const counts = Object.fromEntries(VALID_STATUSES.map(status => [status, 0]));
  for (const row of valid) counts[row.status] += 1;
  const attended = counts.present + counts.late;
  return { total: valid.length, counts,
    attendancePercent: valid.length ? Math.round(attended / valid.length * 100) : 0,
    absentRate: valid.length ? Math.round(counts.absent / valid.length * 100) : 0,
    excusedRate: valid.length ? Math.round(counts.excused / valid.length * 100) : 0 };
}
function attendanceByStudent(records = []) {
  return records.reduce((groups, row) => {
    const id = String(row.studentId ?? "unknown");
    (groups[id] ||= []).push(row);
    return groups;
  }, {});
}
module.exports = { summarizeAttendance, attendanceByStudent, VALID_STATUSES };
