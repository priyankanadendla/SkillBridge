function normalizeMentor(mentor) {
  const id = String(mentor?.id ?? "").trim();
  const capacity = Number(mentor?.capacity);
  const current = Number(mentor?.currentAssignments || 0);
  if (!id || !Number.isInteger(capacity) || capacity < 0 || !Number.isInteger(current) || current < 0 || current > capacity) {
    throw new Error("Mentor has invalid assignment capacity.");
  }
  return { ...mentor, id, capacity, currentAssignments: current, remaining: capacity - current };
}
function allocateStudents(students = [], mentors = []) {
  if (!Array.isArray(students) || !Array.isArray(mentors)) throw new TypeError("Students and mentors must be arrays.");
  const available = mentors.map(normalizeMentor).filter(item => item.remaining > 0);
  const assignments = [], unassigned = [];
  for (const student of students) {
    const preferred = String(student.preferredMentorId || "");
    const candidates = available.filter(item => item.remaining > 0);
    candidates.sort((a, b) => Number(b.id === preferred) - Number(a.id === preferred) ||
      a.currentAssignments - b.currentAssignments || a.id.localeCompare(b.id));
    const mentor = candidates[0];
    if (!mentor) { unassigned.push(student); continue; }
    mentor.currentAssignments += 1;
    mentor.remaining -= 1;
    assignments.push({ studentId: student.id, mentorId: mentor.id });
  }
  return { assignments, unassigned, mentors: available.map(({ id, capacity, currentAssignments, remaining }) =>
    ({ id, capacity, currentAssignments, remaining })) };
}
module.exports = { normalizeMentor, allocateStudents };
