function numericValues(values) {
  return values.map(Number).filter(value => Number.isFinite(value));
}
function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
function countSkills(value) {
  const items = Array.isArray(value) ? value : String(value || "").split(/[,;|]+/);
  return new Set(items.map(item => String(item).trim().toLowerCase()).filter(Boolean)).size;
}
function summarizeCohort(students = []) {
  if (!Array.isArray(students)) throw new TypeError("Students must be an array.");
  const cgpas = numericValues(students.map(item => item.cgpa));
  const years = numericValues(students.map(item => item.graduation_year || item.graduationYear));
  const skills = students.map(item => countSkills(item.skills));
  const average = values => values.length
    ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 100) / 100
    : 0;
  return {
    students: students.length,
    averageCgpa: average(cgpas),
    medianCgpa: median(cgpas),
    averageSkills: average(skills),
    graduationYears: [...new Set(years)].sort((a, b) => a - b),
    withResume: students.filter(item => Boolean(item.resumeUrl || item.resume_url)).length,
    withProjects: students.filter(item => Number(item.projectCount || 0) > 0).length
  };
}
module.exports = { summarizeCohort, median, numericValues, countSkills };
