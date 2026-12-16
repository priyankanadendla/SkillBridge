function evaluate({ registered = false, attendedSessions = 0, requiredSessions = 0, totalSessions } = {}) {
  const attended = Number(attendedSessions);
  const required = Number(requiredSessions);
  const total = totalSessions === undefined ? required : Number(totalSessions);
  if (![attended, required, total].every(Number.isInteger) ||
      attended < 0 || required < 0 || total < 0 || attended > total || required > total) {
    throw new Error("invalid attendance counts");
  }
  const isRegistered = Boolean(registered);
  const attendancePercent = total ? Math.round(attended / total * 100) : 100;
  const eligible = isRegistered && attended >= required;
  return {
    registered: isRegistered,
    attendedSessions: attended,
    requiredSessions: required,
    totalSessions: total,
    attendancePercent,
    eligible,
    status: !isRegistered ? "not_registered" : eligible ? "eligible" : "attendance_pending",
    sessionsRemaining: Math.max(0, required - attended)
  };
}
function summarizeAttendance(records = []) {
  if (!Array.isArray(records)) throw new TypeError("attendance records must be an array");
  const evaluated = records.map(record => evaluate(record));
  return {
    students: evaluated.length,
    eligible: evaluated.filter(item => item.eligible).length,
    ineligible: evaluated.filter(item => !item.eligible).length,
    averageAttendancePercent: evaluated.length
      ? Math.round(evaluated.reduce((sum, item) => sum + item.attendancePercent, 0) / evaluated.length)
      : 0,
    records: evaluated
  };
}
module.exports = { evaluate, summarizeAttendance };
