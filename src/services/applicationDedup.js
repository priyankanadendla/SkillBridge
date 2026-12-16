function positiveId(value, field) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new TypeError(field + " must be a positive integer.");
  }
  return id;
}
function duplicateApplicationKey(studentId, opportunityId) {
  const student = positiveId(studentId, "Student ID");
  const opportunity = positiveId(opportunityId, "Opportunity ID");
  return student + ":" + opportunity;
}
function findDuplicateApplication(rows, studentId, opportunityId) {
  if (!Array.isArray(rows)) throw new TypeError("application rows must be an array");
  const key = duplicateApplicationKey(studentId, opportunityId);
  return rows.find(row => duplicateApplicationKey(row.student_id, row.opportunity_id) === key) || null;
}
function findDuplicates(rows = []) {
  const seen = new Map();
  const duplicates = [];
  for (const row of rows) {
    const key = duplicateApplicationKey(row.student_id, row.opportunity_id);
    if (seen.has(key)) duplicates.push({ key, first: seen.get(key), duplicate: row });
    else seen.set(key, row);
  }
  return duplicates;
}
module.exports = { duplicateApplicationKey, findDuplicateApplication, findDuplicates, positiveId };
