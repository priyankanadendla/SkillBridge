function countWords(value) {
  return String(value ?? "").trim().split(/\s+/).filter(Boolean).length;
}
function assessProjectHealth(project = {}) {
  const checks = [
    { key: "title", complete: Boolean(String(project.title || "").trim()), weight: 10 },
    { key: "description", complete: countWords(project.description) >= 20, weight: 20 },
    { key: "technologies", complete: Array.isArray(project.technologies) && project.technologies.length >= 2, weight: 15 },
    { key: "repository", complete: Boolean(project.repository_url || project.repositoryUrl), weight: 20 },
    { key: "demo", complete: Boolean(project.demo_url || project.demoUrl), weight: 15 },
    { key: "outcomes", complete: countWords(project.outcomes) >= 10, weight: 20 }
  ];
  const score = checks.reduce((sum, item) => sum + (item.complete ? item.weight : 0), 0);
  return { score, checks, missing: checks.filter(item => !item.complete).map(item => item.key),
    grade: score >= 85 ? "strong" : score >= 60 ? "developing" : "incomplete" };
}
function assessPortfolioHealth(projects = []) {
  if (!Array.isArray(projects)) throw new TypeError("Projects must be an array.");
  const reports = projects.map(project => ({ id: project.id ?? null, title: project.title || "Untitled", ...assessProjectHealth(project) }));
  const averageScore = reports.length ? Math.round(reports.reduce((sum, item) => sum + item.score, 0) / reports.length) : 0;
  return { projectCount: reports.length, averageScore, reports,
    strongProjects: reports.filter(item => item.grade === "strong").length,
    projectsNeedingWork: reports.filter(item => item.grade !== "strong").length };
}
module.exports = { countWords, assessProjectHealth, assessPortfolioHealth };
