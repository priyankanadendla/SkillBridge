function normalizeList(value) {
  return (Array.isArray(value) ? value : String(value || "").split(/[,;]+/))
    .map(item => String(item).trim().toLowerCase()).filter(Boolean);
}
function filterStudentDirectory(students = [], filters = {}) {
  if (!Array.isArray(students)) throw new TypeError("students must be an array");
  const query = String(filters.q || "").trim().toLowerCase();
  const department = String(filters.department || "").trim().toLowerCase();
  const skill = String(filters.skill || "").trim().toLowerCase();
  const rows = students.filter(student => {
    if (student.role && student.role !== "student") return false;
    if (department && String(student.department || "").toLowerCase() !== department) return false;
    if (skill && !normalizeList(student.skills).includes(skill)) return false;
    const searchable = [student.name, student.department, ...normalizeList(student.skills)].join(" ").toLowerCase();
    return !query || searchable.includes(query);
  }).map(({ id, name, department, graduation_year, skills }) => ({ id, name, department, graduation_year, skills }));
  const sortBy = filters.sortBy || "name";
  rows.sort((a, b) => String(a[sortBy] || "").localeCompare(String(b[sortBy] || "")));
  const offset = Math.max(0, Number(filters.offset) || 0);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || rows.length || 1));
  return rows.slice(offset, offset + limit);
}
module.exports = { filterStudentDirectory, normalizeList };
