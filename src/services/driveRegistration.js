function validateDriveRegistration(student = {}, drive = {}) {
  const errors = [];
  if (!student.id) errors.push("STUDENT_ID_REQUIRED");
  if (!drive.id) errors.push("DRIVE_ID_REQUIRED");
  const deadline = drive.registrationDeadline ? Date.parse(drive.registrationDeadline) : Infinity;
  const now = drive.now ? Date.parse(drive.now) : Date.now();
  if (!Number.isFinite(now)) errors.push("INVALID_CURRENT_DATE");
  if (drive.registrationDeadline && !Number.isFinite(deadline)) errors.push("INVALID_REGISTRATION_DEADLINE");
  if (Number.isFinite(deadline) && Number.isFinite(now) && now > deadline) errors.push("REGISTRATION_CLOSED");
  if (drive.capacity != null) {
    const capacity = Number(drive.capacity), registered = Number(drive.registeredCount ?? 0);
    if (!Number.isInteger(capacity) || capacity < 0 || !Number.isInteger(registered) || registered < 0) errors.push("INVALID_CAPACITY");
    else if (registered >= capacity) errors.push("DRIVE_FULL");
  }
  if (drive.allowedDepartments?.length &&
      !drive.allowedDepartments.map(value => String(value).toLowerCase()).includes(String(student.department || "").toLowerCase())) {
    errors.push("DEPARTMENT_NOT_ALLOWED");
  }
  return { valid: errors.length === 0, errors };
}
function registrationCapacity(drive = {}) {
  const capacity = Math.max(0, Number(drive.capacity) || 0);
  const registered = Math.max(0, Number(drive.registeredCount) || 0);
  return { capacity, registered, remaining: Math.max(0, capacity - registered), full: registered >= capacity };
}
module.exports = { validateDriveRegistration, registrationCapacity };
