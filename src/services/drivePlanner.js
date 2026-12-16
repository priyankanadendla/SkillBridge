function validateDrive(input = {}) {
  const name = String(input.name || "").trim();
  const capacity = Number(input.capacity);
  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(input.endsAt);
  const errors = [];
  if (!name) errors.push("NAME_REQUIRED");
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) errors.push("INVALID_CAPACITY");
  if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) errors.push("INVALID_DATE_RANGE");
  if (input.registrationDeadline && Date.parse(input.registrationDeadline) > startsAt.getTime()) errors.push("REGISTRATION_DEADLINE_AFTER_START");
  return { valid: errors.length === 0, errors, normalized: errors.length ? null : {
    name, capacity, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(),
    registrationDeadline: input.registrationDeadline ? new Date(input.registrationDeadline).toISOString() : null
  }};
}
function allocateDriveSlots(students = [], capacity) {
  if (!Array.isArray(students)) throw new TypeError("Students must be an array.");
  const seats = Number(capacity);
  if (!Number.isInteger(seats) || seats < 0) throw new RangeError("Capacity must be a non-negative integer.");
  const unique = [...new Map(students.map(student => [String(student.id), student])).values()];
  const allocated = unique.slice(0, seats);
  return { allocated, waitlisted: unique.slice(seats), seatsUsed: allocated.length,
    seatsRemaining: Math.max(0, seats - allocated.length) };
}
module.exports = { validateDrive, allocateDriveSlots };
