function normalize(value) { return String(value ?? "").trim().toLowerCase(); }
function evaluate(student = {}, criteria = {}) {
  const checks = [];
  if (criteria.minCgpa != null) {
    const cgpa = Number(student.cgpa);
    const minimum = Number(criteria.minCgpa);
    checks.push({ rule: "minCgpa", passed: Number.isFinite(cgpa) && cgpa >= minimum,
      actual: Number.isFinite(cgpa) ? cgpa : null, required: minimum });
  }
  if (criteria.maxBacklogs != null) {
    const backlogs = Number(student.backlogs ?? 0);
    const maximum = Number(criteria.maxBacklogs);
    checks.push({ rule: "maxBacklogs", passed: Number.isInteger(backlogs) && backlogs <= maximum,
      actual: backlogs, required: maximum });
  }
  if (criteria.branches?.length) {
    const allowed = criteria.branches.map(normalize);
    checks.push({ rule: "branch", passed: allowed.includes(normalize(student.branch)),
      actual: normalize(student.branch), required: allowed });
  }
  if (criteria.skills?.length) {
    const have = new Set((Array.isArray(student.skills) ? student.skills : []).map(normalize));
    const missing = criteria.skills.filter(skill => !have.has(normalize(skill)));
    checks.push({ rule: "skills", passed: missing.length === 0, missing });
  }
  if (criteria.graduationYears?.length) {
    const year = Number(student.graduationYear);
    const allowed = criteria.graduationYears.map(Number);
    checks.push({ rule: "graduationYear", passed: allowed.includes(year), actual: year, required: allowed });
  }
  const failedRules = checks.filter(item => !item.passed).map(item => item.rule);
  return { eligible: failedRules.length === 0, checks, failedRules, passedRules: checks.length - failedRules.length };
}
module.exports = { evaluate, normalize };
