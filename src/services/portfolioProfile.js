const { validateExternalUrl } = require("./urlValidator");
const { normalizeText } = require("./textSafety");
const TECHNOLOGY_LIMIT = 20;
function normalizeTechnologies(values = []) {
  const rows = Array.isArray(values) ? values : String(values || "").split(/[,;]+/);
  return [...new Set(rows.map(value => String(value).trim().toLowerCase()).filter(Boolean))].slice(0, TECHNOLOGY_LIMIT);
}
function optionalUrl(value, field) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const result = validateExternalUrl(raw);
  if (!result.valid) throw new Error(field + " must be a valid HTTPS URL.");
  return result.url;
}
function normalizeProject(input = {}) {
  const title = normalizeText(input.title, { maxLength: 120 }).value;
  const description = normalizeText(input.description, { maxLength: 2000, allowNewlines: true }).value;
  if (!title) throw new Error("Project title is required.");
  if (!description) throw new Error("Project description is required.");
  const startDate = input.startDate ? String(input.startDate) : null;
  const endDate = input.endDate ? String(input.endDate) : null;
  if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new Error("Start date must use YYYY-MM-DD.");
  if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) throw new Error("End date must use YYYY-MM-DD.");
  if (startDate && endDate && endDate < startDate) throw new Error("End date cannot be before start date.");
  return { title, description, technologies: normalizeTechnologies(input.technologies),
    repositoryUrl: optionalUrl(input.repositoryUrl, "Repository URL"),
    demoUrl: optionalUrl(input.demoUrl, "Demo URL"), startDate, endDate };
}
function normalizeResumeProfile(input = {}) {
  const summary = normalizeText(input.summary, { maxLength: 1200, allowNewlines: true }).value;
  const education = normalizeText(input.education, { maxLength: 2000, allowNewlines: true }).value;
  const experience = normalizeText(input.experience, { maxLength: 3000, allowNewlines: true }).value;
  const skills = normalizeTechnologies(input.skills);
  const links = (Array.isArray(input.links) ? input.links : [])
    .map(value => optionalUrl(value, "Profile link")).filter(Boolean).slice(0, 8);
  return { summary, education, experience, skills, links };
}
function scorePortfolio(profile = {}, projects = []) {
  const checks = [
    { key: "summary", complete: Boolean(profile.summary), weight: 20 },
    { key: "education", complete: Boolean(profile.education), weight: 15 },
    { key: "skills", complete: normalizeTechnologies(profile.skills).length >= 3, weight: 15 },
    { key: "projects", complete: projects.length >= 2, weight: 25 },
    { key: "projectLinks", complete: projects.some(project => project.repository_url || project.demo_url || project.repositoryUrl || project.demoUrl), weight: 15 },
    { key: "experience", complete: Boolean(profile.experience), weight: 10 }
  ];
  const score = checks.reduce((sum, item) => sum + (item.complete ? item.weight : 0), 0);
  return { score, checks, missing: checks.filter(item => !item.complete).map(item => item.key),
    level: score >= 85 ? "strong" : score >= 60 ? "developing" : "needs_work" };
}
function summarizeProjects(projects = []) {
  const rows = Array.isArray(projects) ? projects : [];
  const technologies = [...new Set(rows.flatMap(project => normalizeTechnologies(project.technologies)))].sort();
  return { count: rows.length, technologies,
    projectsWithRepository: rows.filter(item => item.repository_url || item.repositoryUrl).length,
    projectsWithDemo: rows.filter(item => item.demo_url || item.demoUrl).length };
}
module.exports = { normalizeTechnologies, normalizeProject, normalizeResumeProfile, scorePortfolio, summarizeProjects };
