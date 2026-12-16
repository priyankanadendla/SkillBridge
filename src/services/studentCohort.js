function assignCohort(student = {}) {
  const year = Number(student.graduationYear ?? student.graduation_year);
  const department = String(student.department || "").trim().toUpperCase();
  if (!Number.isInteger(year) || year < 2000 || year > 2100) throw new RangeError("Valid graduation year is required");
  if (!department || department.length > 30) throw new TypeError("Department is required");
  return { key: year + "-" + department, graduationYear: year, department };
}
function groupStudentsByCohort(students = []) {
  if (!Array.isArray(students)) throw new TypeError("students must be an array");
  return students.reduce((groups, student) => {
    const cohort = assignCohort(student);
    (groups[cohort.key] ||= []).push(student);
    return groups;
  }, {});
}
function summarizeCohorts(students = []) {
  const groups = groupStudentsByCohort(students);
  return Object.entries(groups).map(([key, members]) => ({
    key, size: members.length,
    studentsWithSkills: members.filter(item => String(item.skills || "").trim()).length
  })).sort((a, b) => a.key.localeCompare(b.key));
}
module.exports = { assignCohort, groupStudentsByCohort, summarizeCohorts };
