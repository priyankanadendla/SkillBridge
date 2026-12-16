function list(value) {
  const values = Array.isArray(value)
    ? value.flatMap(item => String(item || "").split(/[,;|]+/))
    : String(value || "").split(/[,;|]+/);
  return [...new Set(values.map(item => String(item).trim().toLowerCase()).filter(Boolean))];
}
function scoreJobFit(student = {}, job = {}, preferences = {}) {
  const skills = list(student.skills);
  const required = list(job.skills);
  const matched = required.filter(skill => skills.includes(skill));
  const missing = required.filter(skill => !skills.includes(skill));
  const skillScore = required.length ? matched.length / required.length * 100 : 100;
  const year = Number(student.graduation_year || student.graduationYear);
  const minYear = Number(job.minimum_graduation_year);
  const maxYear = Number(job.maximum_graduation_year);
  const yearEligible = !(job.minimum_graduation_year && (!Number.isFinite(year) || year < minYear)) &&
    !(job.maximum_graduation_year && (!Number.isFinite(year) || year > maxYear));
  const cgpa = Number(student.cgpa);
  const cgpaEligible = job.minimum_cgpa == null || (Number.isFinite(cgpa) && cgpa >= Number(job.minimum_cgpa));
  const locationMatch = !preferences.location ||
    String(job.location || "").toLowerCase().includes(String(preferences.location).toLowerCase()) ||
    String(job.mode || "").toLowerCase() === "remote";
  const modeMatch = !preferences.mode ||
    String(job.mode || "").toLowerCase() === String(preferences.mode).toLowerCase();
  const score = Math.round(skillScore * .65 + Number(yearEligible && cgpaEligible) * 20 +
    Number(locationMatch) * 10 + Number(modeMatch) * 5);
  return {
    score, eligible: yearEligible && cgpaEligible, skillScore: Math.round(skillScore),
    matchedSkills: matched, missingSkills: missing, locationMatch, modeMatch,
    reasons: [
      ...(!yearEligible ? ["Graduation year does not meet the role criteria."] : []),
      ...(!cgpaEligible ? ["CGPA is below the role minimum."] : []),
      ...(missing.length ? ["Missing skills: " + missing.join(", ")] : [])
    ]
  };
}
module.exports = { scoreJobFit, list };
