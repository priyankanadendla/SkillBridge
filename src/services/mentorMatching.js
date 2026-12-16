function normalizeSkills(values) {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.map(value => String(value ?? "").trim().toLowerCase()).filter(Boolean))];
}
function calculateMentorFit(studentSkills, mentorSkills) {
  const student = new Set(normalizeSkills(studentSkills));
  const mentor = normalizeSkills(mentorSkills);
  const matchedSkills = mentor.filter(skill => student.has(skill));
  const coverage = mentor.length ? Math.round(matchedSkills.length / mentor.length * 100) : 0;
  const overlap = student.size ? Math.round(matchedSkills.length / student.size * 100) : 0;
  return { matchedSkills, matchPercent: coverage, studentCoveragePercent: overlap };
}
function matchMentors(student = {}, mentors = [], options = {}) {
  if (!Array.isArray(mentors)) throw new TypeError("mentors must be an array");
  const minimum = Number.isFinite(options.minimumMatch) ? options.minimumMatch : 0;
  const results = mentors.map((mentor, index) => {
    const fit = calculateMentorFit(student.skills, mentor.skills);
    const availability = mentor.available === false ? 0 : 1;
    const score = Math.round(fit.matchPercent * 0.8 + availability * 20);
    return { mentor, ...fit, score, available: Boolean(availability), index };
  });
  return results.filter(item => item.matchPercent >= minimum)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ mentor, matchedSkills, matchPercent, studentCoveragePercent, score, available }) =>
      ({ mentor, matchedSkills, matchPercent, studentCoveragePercent, score, available }));
}
module.exports = { matchMentors, calculateMentorFit, normalizeSkills };
