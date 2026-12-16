function countByStatus(records = []) {
  return records.reduce((counts, record) => {
    const status = String(record.status || "unknown").toLowerCase();
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});
}
function calculateDriveMetrics(drive = {}, registrations = [], attendance = []) {
  if (!Array.isArray(registrations) || !Array.isArray(attendance)) {
    throw new TypeError("registrations and attendance must be arrays");
  }
  const capacity = Math.max(0, Number(drive.capacity) || 0);
  const registered = registrations.length;
  const attended = attendance.filter(item => item.status === "present" || item.status === "late").length;
  const selected = registrations.filter(item => item.status === "Selected").length;
  const rejected = registrations.filter(item => item.status === "Rejected").length;
  return {
    driveId: drive.id ?? null,
    capacity,
    registered,
    seatsRemaining: Math.max(0, capacity - registered),
    capacityPercent: capacity ? Math.min(100, Math.round(registered / capacity * 100)) : 0,
    attendancePercent: registrations.length ? Math.round(attended / registrations.length * 100) : 0,
    selected,
    rejected,
    selectionRate: registrations.length ? Math.round(selected / registrations.length * 10000) / 100 : 0,
    registrationStatuses: countByStatus(registrations)
  };
}
module.exports = { calculateDriveMetrics, countByStatus };
