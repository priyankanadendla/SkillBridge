function text(value, limit) {
  return String(value ?? "").normalize("NFKC").replace(/[<>]/g, "").trim().slice(0, limit);
}
function buildResumeSummary(profile = {}, projects = []) {
  const name = text(profile.name, 100);
  const education = text(profile.education, 300);
  const summary = text(profile.summary, 700);
  const skills = [...new Set((Array.isArray(profile.skills) ? profile.skills : String(profile.skills || "").split(/[,;]+"))
    .map(value => text(value, 50).toLowerCase()).filter(Boolean))].slice(0, 30);
  const projectHighlights = projects.slice(0, 5).map(project => ({
    title: text(project.title, 100),
    description: text(project.description, 250),
    technologies: Array.isArray(project.technologies) ? project.technologies.map(value => text(value, 40)).slice(0, 10) : []
  })).filter(project => project.title);
  const sections = { name: Boolean(name), education: Boolean(education), summary: Boolean(summary),
    skills: skills.length > 0, projects: projectHighlights.length > 0 };
  const completed = Object.values(sections).filter(Boolean).length;
  return { name, education, summary, skills, projectHighlights, sections,
    completenessPercent: Math.round(completed / Object.keys(sections).length * 100) };
}
module.exports = { buildResumeSummary };
