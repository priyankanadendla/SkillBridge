function normalizeStudent(student, index) {
  const id = String(student.id ?? "").trim();
  if (!id) throw new Error("student id is required at row " + (index + 1));
  const completed = Number(student.completedTasks ?? 0);
  const total = Number(student.totalTasks ?? 0);
  if (!Number.isInteger(completed) || !Number.isInteger(total) ||
      completed < 0 || total < 0 || completed > total) {
    throw new Error("invalid task counts for student " + id);
  }
  return { id, completed, total };
}
function percentage(completed, total) {
  return total ? Math.round(completed / total * 100) : 0;
}
function summarize(students = [], options = {}) {
  if (!Array.isArray(students)) throw new TypeError("students must be an array");
  const rows = students.map(normalizeStudent);
  const ids = rows.map(row => row.id);
  if (new Set(ids).size !== ids.length) throw new Error("student ids must be unique");
  const totalTasks = rows.reduce((sum, row) => sum + row.total, 0);
  const completedTasks = rows.reduce((sum, row) => sum + row.completed, 0);
  const atRiskThreshold = Number.isInteger(options.atRiskBelow) ? options.atRiskBelow : 40;
  if (atRiskThreshold < 0 || atRiskThreshold > 100) throw new Error("atRiskBelow must be 0-100");
  const studentProgress = rows.map(row => ({
    ...row,
    progressPercent: percentage(row.completed, row.total),
    atRisk: row.total > 0 && percentage(row.completed, row.total) < atRiskThreshold
  }));
  const distribution = { notStarted: 0, developing: 0, onTrack: 0, complete: 0 };
  for (const student of studentProgress) {
    if (student.progressPercent === 0) distribution.notStarted += 1;
    else if (student.progressPercent < 40) distribution.developing += 1;
    else if (student.progressPercent < 100) distribution.onTrack += 1;
    else distribution.complete += 1;
  }
  return {
    students: rows.length,
    totalTasks,
    completedTasks,
    progressPercent: percentage(completedTasks, totalTasks),
    atRiskStudents: studentProgress.filter(row => row.atRisk).map(row => row.id),
    distribution,
    studentProgress
  };
}
module.exports = { summarize, normalizeStudent, percentage };
