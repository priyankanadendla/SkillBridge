function cleanText(value, limit) {
  return String(value ?? "").normalize("NFKC").replace(/[<>]/g, "").trim().slice(0, limit);
}
function buildResumeSummary(profile = {}, projects = []) {
  const name = cleanText(profile.name, 100);
  const education = cleanText(profile.education, 300);
  const summary = cleanText(profile.summary, 700);
  const rawSkills = Array.isArray(profile.skills)
    ? profile.skills
    : String(profile.skills || "").split(/[,;]+/);
  const skills = [...new Set(rawSkills.map(value => cleanText(value, 50).toLowerCase()).filter(Boolean))].slice(0, 30);
  const projectHighlights = projects.slice(0, 5).map(project => ({
    title: cleanText(project.title, 100),
    description: cleanText(project.description, 250),
    technologies: Array.isArray(project.technologies)
      ? project.technologies.map(value => cleanText(value, 40)).slice(0, 10)
      : []
  })).filter(project => project.title);
  const sections = {
    name: Boolean(name),
    education: Boolean(education),
    summary: Boolean(summary),
    skills: skills.length > 0,
    projects: projectHighlights.length > 0
  };
  const completed = Object.values(sections).filter(Boolean).length;
  return {
    name, education, summary, skills, projectHighlights, sections,
    completenessPercent: Math.round(completed / Object.keys(sections).length * 100)
  };
}
module.exports = { buildResumeSummary, cleanText };
