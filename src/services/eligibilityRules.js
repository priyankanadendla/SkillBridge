const csv = value => (Array.isArray(value) ? value : String(value || "").split(","))
  .map(item => String(item).trim().toLowerCase()).filter(Boolean);
function evaluateEligibility(student = {}, opportunity = {}) {
  const reasons = [];
  const required = csv(opportunity.skills);
  const skills = new Set(csv(student.skills));
  const missing = required.filter(skill => !skills.has(skill));
  if (missing.length) reasons.push({ code: "MISSING_SKILLS", details: missing });
  const year = Number(student.graduation_year ?? student.graduationYear);
  if (opportunity.min_graduation_year && (!Number.isFinite(year) || year < Number(opportunity.min_graduation_year))) {
    reasons.push({ code: "GRADUATION_YEAR_TOO_EARLY" });
  }
  if (opportunity.max_graduation_year && (!Number.isFinite(year) || year > Number(opportunity.max_graduation_year))) {
    reasons.push({ code: "GRADUATION_YEAR_TOO_LATE" });
  }
  const requiredDepartment = String(opportunity.department || "").trim().toLowerCase();
  const department = String(student.department || "").trim().toLowerCase();
  if (requiredDepartment && department && requiredDepartment !== department) {
    reasons.push({ code: "DEPARTMENT_MISMATCH" });
  }
  if (opportunity.minCgpa != null && Number(student.cgpa) < Number(opportunity.minCgpa)) {
    reasons.push({ code: "CGPA_BELOW_MINIMUM", required: Number(opportunity.minCgpa) });
  }
  return { eligible: reasons.length === 0, reasons,
    matchedSkills: required.filter(skill => skills.has(skill)), missingSkills: missing,
    requiredSkillCount: required.length };
}
module.exports = { evaluateEligibility, csv };
