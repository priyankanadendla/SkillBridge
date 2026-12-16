function normalizeMentor(mentor) {
  const id = String(mentor.id ?? "").trim();
  const capacity = Number(mentor.capacity ?? 0);
  const assigned = Number(mentor.assigned ?? 0);
  if (!id || !Number.isInteger(capacity) || capacity < 0 ||
      !Number.isInteger(assigned) || assigned < 0 || assigned > capacity) {
    throw new Error("Invalid mentor capacity record.");
  }
  return { ...mentor, id, capacity, assigned, remaining: capacity - assigned };
}
function rankMentors(mentors = [], requiredSkills = []) {
  if (!Array.isArray(mentors)) throw new TypeError("Mentors must be an array.");
  const skills = new Set(requiredSkills.map(value => String(value).toLowerCase()));
  return mentors.map(mentor => {
    const normalized = normalizeMentor(mentor);
    const expertise = (normalized.skills || []).map(value => String(value).toLowerCase());
    const matches = expertise.filter(value => skills.has(value));
    const skillFit = skills.size ? Math.round(matches.length / skills.size * 100) : 0;
    const availability = normalized.capacity ? Math.round(normalized.remaining / normalized.capacity * 100) : 0;
    return { ...normalized, matchedSkills: [...new Set(matches)], skillFit, availability,
      score: Math.round(skillFit * 0.75 + availability * 0.25) };
  }).filter(mentor => mentor.remaining > 0)
    .sort((a, b) => b.score - a.score || b.remaining - a.remaining);
}
function assignMentor(mentors = [], requiredSkills = []) {
  const candidates = rankMentors(mentors, requiredSkills);
  if (!candidates.length) return { assigned: false, mentor: null, reason: "NO_CAPACITY" };
  return { assigned: true, mentor: candidates[0], alternatives: candidates.slice(1) };
}
module.exports = { normalizeMentor, rankMentors, assignMentor };
