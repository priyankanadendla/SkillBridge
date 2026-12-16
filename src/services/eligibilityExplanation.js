function normalizeSkill(value) {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}
function explainEligibility(student = {}, opportunity = {}) {
  const reasons = [];
  const minimum = opportunity.minCgpa == null ? null : Number(opportunity.minCgpa);
  const cgpa = Number(student.cgpa);
  if (minimum !== null && (!Number.isFinite(cgpa) || cgpa < minimum)) {
    reasons.push({ code: "CGPA_BELOW_MINIMUM", message: "Minimum CGPA requirement is not met", required: minimum });
  }
  const required = (opportunity.requiredSkills || []).map(normalizeSkill).filter(Boolean);
  const owned = new Set((student.skills || []).map(normalizeSkill).filter(Boolean));
  const missing = [...new Set(required)].filter(skill => !owned.has(skill));
  if (missing.length) reasons.push({ code: "SKILLS_MISSING", message: "Required skills are missing", details: missing });
  if (opportunity.active === false) reasons.push({ code: "OPPORTUNITY_INACTIVE", message: "Opportunity is inactive" });
  if (opportunity.department && student.department && normalizeSkill(opportunity.department) !== normalizeSkill(student.department)) {
    reasons.push({ code: "DEPARTMENT_MISMATCH", message: "Student department does not match the opportunity" });
  }
  return { eligible: reasons.length === 0, reasons, matchedSkills: [...new Set(required)].filter(skill => owned.has(skill)), missingSkills: missing };
}
module.exports = { explainEligibility, normalizeSkill };
