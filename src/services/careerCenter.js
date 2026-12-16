const SKILL_ALIASES = Object.freeze({
  js: "javascript", nodejs: "node.js", node: "node.js", postgres: "postgresql",
  "react.js": "react", "c++": "cpp", "c#": "csharp"
});
const SKILL_GROUPS = Object.freeze({
  programming: ["java", "javascript", "python", "c", "cpp"],
  frontend: ["html", "css", "react", "angular", "vue"],
  backend: ["node.js", "express", "spring boot", "django", "rest apis"],
  data: ["sql", "mysql", "postgresql", "mongodb", "sqlite", "excel", "power bi"],
  cloud: ["aws", "azure", "gcp", "docker", "kubernetes", "linux"],
  foundations: ["data structures", "algorithms", "oop", "dbms", "git"]
});
const WEIGHTS = Object.freeze({
  identity: 10, education: 10, skills: 20, resume: 15,
  projects: 15, applications: 10, practice: 10, goals: 10
});
const LEARNING_PATHS = Object.freeze({
  java: [
    ["Java syntax, collections and OOP", 10, "foundation"],
    ["Exceptions, streams and testing", 8, "practice"],
    ["Build a REST service with Spring Boot", 14, "project"]
  ],
  javascript: [
    ["JavaScript fundamentals", 8, "foundation"],
    ["Async programming and browser APIs", 6, "practice"],
    ["Build and deploy a small application", 10, "project"]
  ],
  python: [
    ["Python core syntax and data structures", 8, "foundation"],
    ["Files, modules and automated tests", 6, "practice"],
    ["Build a data or API project", 12, "project"]
  ],
  sql: [
    ["Relational modelling and SQL queries", 7, "foundation"],
    ["Joins, aggregation and indexes", 7, "practice"],
    ["Design a sample database", 8, "project"]
  ],
  react: [
    ["Components, props and state", 8, "foundation"],
    ["Hooks, routing and API integration", 8, "practice"],
    ["Build an accessible interface", 12, "project"]
  ],
  "node.js": [
    ["Node.js runtime and modules", 6, "foundation"],
    ["Express APIs and middleware", 8, "practice"],
    ["Build a secure API", 12, "project"]
  ]
});
const QUESTIONS = Object.freeze({
  general: [
    "Tell me about yourself.",
    "What role are you looking for and why?",
    "Describe a challenge you learned from."
  ],
  technical: [
    "Explain a project you built.",
    "How do you debug an issue you cannot reproduce?",
    "How do you test database code?"
  ],
  behavioral: [
    "Describe a disagreement you resolved.",
    "How do you learn a new technology quickly?",
    "How do you prioritise overlapping deadlines?"
  ]
});
function cleanSkill(value) {
  if (typeof value !== "string") return "";
  const normalized = value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
  return SKILL_ALIASES[normalized] || normalized;
}
function splitSkills(value) {
  if (Array.isArray(value)) return value.flatMap(splitSkills);
  if (typeof value !== "string") return [];
  return value.split(/[,;\n|]+/).map(cleanSkill).filter(Boolean);
}
function uniqueSkills(...groups) {
  return [...new Set(groups.flatMap(splitSkills))].sort((a, b) => a.localeCompare(b));
}
function categorizeSkill(value) {
  const skill = cleanSkill(value);
  return Object.entries(SKILL_GROUPS).find(([, skills]) => skills.includes(skill))?.[0] || "other";
}
function compareSkills(owned, required) {
  const have = new Set(uniqueSkills(owned));
  const all = uniqueSkills(required);
  const matched = all.filter(skill => have.has(skill));
  const missing = all.filter(skill => !have.has(skill));
  return {
    matched,
    missing,
    coveragePercent: all.length ? Math.round(matched.length / all.length * 100) : 100
  };
}
function parseYear(value) {
  const year = Number(value);
  return Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : null;
}
function scoreOpportunity(profile = {}, job = {}, preferences = {}) {
  const gap = compareSkills(profile.skills || [], job.skills || []);
  const graduationYear = parseYear(profile.graduation_year || profile.graduationYear);
  const minimumYear = parseYear(job.minimum_graduation_year);
  const maximumYear = parseYear(job.maximum_graduation_year);
  const eligible = !(graduationYear && minimumYear && graduationYear < minimumYear) &&
    !(graduationYear && maximumYear && graduationYear > maximumYear);
  const preferredMode = String(preferences.mode || "").toLowerCase();
  const jobMode = String(job.mode || "").toLowerCase();
  const modeMatch = !preferredMode || preferredMode === jobMode;
  const preferredLocation = String(preferences.location || "").toLowerCase();
  const jobLocation = String(job.location || "").toLowerCase();
  const locationMatch = !preferredLocation || jobLocation.includes(preferredLocation) || jobMode === "remote";
  const score = Math.round(
    gap.coveragePercent * 0.7 +
    (eligible ? 20 : 0) +
    ((Number(modeMatch) + Number(locationMatch)) * 50) * 0.1
  );
  const reasons = [];
  if (gap.matched.length) reasons.push("Matches " + gap.matched.length + " listed skills.");
  if (gap.missing.length) reasons.push("Build: " + gap.missing.join(", "));
  if (!eligible) reasons.push("Graduation year is outside the stated eligibility range.");
  if (!modeMatch) reasons.push("Work mode differs from your preference.");
  if (!locationMatch) reasons.push("Location differs from your preference.");
  return {
    opportunityId: job.id ?? null,
    title: String(job.title || ""),
    company: String(job.company || ""),
    score,
    eligible,
    skillCoverage: gap.coveragePercent,
    matchedSkills: gap.matched,
    missingSkills: gap.missing,
    reasons,
    recommendation: score >= 80 && eligible ? "strong_match" :
      score >= 55 && eligible ? "potential_match" : "stretch_role"
  };
}
function rankOpportunities(profile, jobs = [], preferences = {}) {
  if (!Array.isArray(jobs)) throw new TypeError("opportunities must be an array");
  return jobs.map(job => scoreOpportunity(profile, job, preferences))
    .sort((a, b) => b.score - a.score || a.company.localeCompare(b.company));
}
function readinessChecks(profile = {}, activity = {}) {
  return [
    { key: "identity", label: "Complete your basic profile",
      complete: Boolean(profile.name && profile.email), weight: WEIGHTS.identity, action: "profile" },
    { key: "education", label: "Add department and graduation year",
      complete: Boolean(profile.department && parseYear(profile.graduation_year || profile.graduationYear)),
      weight: WEIGHTS.education, action: "profile" },
    { key: "skills", label: "List at least five relevant skills",
      complete: uniqueSkills(profile.skills || []).length >= 5, weight: WEIGHTS.skills, action: "skills" },
    { key: "resume", label: "Complete resume details",
      complete: Boolean(activity.resumeComplete), weight: WEIGHTS.resume, action: "resume" },
    { key: "projects", label: "Document at least one project",
      complete: Number(activity.projectCount || 0) >= 1, weight: WEIGHTS.projects, action: "projects" },
    { key: "applications", label: "Apply to a relevant opportunity",
      complete: Number(activity.applicationCount || 0) >= 1, weight: WEIGHTS.applications, action: "opportunities" },
    { key: "practice", label: "Complete two interview practice sessions",
      complete: Number(activity.practiceCount || 0) >= 2, weight: WEIGHTS.practice, action: "practice" },
    { key: "goals", label: "Set a measurable career goal",
      complete: Number(activity.goalCount || 0) >= 1, weight: WEIGHTS.goals, action: "goals" }
  ];
}
function assessReadiness(profile = {}, activity = {}) {
  const checks = readinessChecks(profile, activity);
  const score = checks.reduce((sum, item) => sum + (item.complete ? item.weight : 0), 0);
  const missing = checks.filter(item => !item.complete);
  return {
    score,
    level: score >= 85 ? "career_ready" : score >= 60 ? "building_momentum" : "getting_started",
    completed: checks.filter(item => item.complete).map(item => item.key),
    missing: missing.map(item => item.key),
    checks,
    nextActions: missing.sort((a, b) => b.weight - a.weight).slice(0, 3)
      .map(({ key, label, action, weight }) => ({ key, label, action, weight }))
  };
}
function buildRoadmap(skills = [], hoursPerWeek = 6) {
  const tasks = [];
  for (const skill of uniqueSkills(skills)) {
    const templates = LEARNING_PATHS[skill] || [
      ["Learn " + skill + " fundamentals", 5, "foundation"],
      ["Practice " + skill + " with exercises", 5, "practice"],
      ["Build a portfolio project using " + skill, 8, "project"]
    ];
    templates.forEach(([title, hours, category], index) => {
      tasks.push({
        id: skill.replace(/[^a-z0-9]+/g, "-") + "-" + (index + 1),
        skill, title, estimatedHours: hours, category,
        sequence: tasks.length + 1, status: "not_started"
      });
    });
  }
  const totalHours = tasks.reduce((sum, task) => sum + task.estimatedHours, 0);
  const weekly = Number(hoursPerWeek) > 0 ? Number(hoursPerWeek) : 6;
  return {
    skills: uniqueSkills(skills), tasks, totalTasks: tasks.length,
    totalEstimatedHours: totalHours, estimatedWeeks: Math.ceil(totalHours / weekly),
    hoursPerWeek: weekly
  };
}
function summarizeTasks(tasks = []) {
  const rows = Array.isArray(tasks) ? tasks : [];
  const completed = rows.filter(item => item.status === "completed").length;
  const inProgress = rows.filter(item => item.status === "in_progress").length;
  const plannedHours = rows.reduce((sum, item) =>
    sum + Math.max(0, Number(item.estimated_hours ?? item.estimatedHours) || 0), 0);
  return {
    total: rows.length, completed, inProgress, remaining: rows.length - completed,
    completionPercent: rows.length ? Math.round(completed / rows.length * 100) : 0,
    plannedHours
  };
}
function validateGoal(input = {}) {
  const title = String(input.title || "").trim();
  const targetRole = String(input.targetRole ?? input.target_role ?? "").trim();
  const targetDate = String(input.targetDate ?? input.target_date ?? "").trim();
  const status = String(input.status || "active").toLowerCase();
  if (!title || title.length > 100) throw new Error("Goal title is required and must be 100 characters or fewer.");
  if (!targetRole || targetRole.length > 100) throw new Error("Target role is required and must be 100 characters or fewer.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) ||
      new Date(targetDate + "T00:00:00.000Z").toISOString().slice(0, 10) !== targetDate) {
    throw new Error("Target date must be a valid YYYY-MM-DD date.");
  }
  if (!["active", "completed", "paused", "cancelled"].includes(status)) {
    throw new Error("Choose a valid goal status.");
  }
  return { title, target_role: targetRole, target_date: targetDate, status };
}
function interviewPlan(role = "Entry-level role", topics = ["general", "technical", "behavioral"]) {
  const selected = [...new Set((Array.isArray(topics) ? topics : String(topics).split(","))
    .map(value => String(value).trim().toLowerCase()).filter(value => Object.hasOwn(QUESTIONS, value)))];
  const questions = selected.flatMap(topic => QUESTIONS[topic].map((prompt, index) => ({
    id: topic + "-" + (index + 1), topic, prompt
  })));
  return { role: String(role).trim() || "Entry-level role", topics: selected,
    questions, totalQuestions: questions.length,
    suggestedDurationMinutes: Math.max(15, questions.length * 4) };
}
function scorePractice(input = {}) {
  const keys = ["clarity", "relevance", "structure", "confidence"];
  const scores = {};
  for (const key of keys) {
    const value = Number(input[key]);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error(key + " must be an integer from 1 to 5.");
    }
    scores[key] = value;
  }
  const total = keys.reduce((sum, key) => sum + scores[key], 0);
  return {
    scores, total, average: Math.round(total / 4 * 100) / 100,
    percentage: Math.round(total / 20 * 100),
    improvement: keys.filter(key => scores[key] === Math.min(...Object.values(scores)))
  };
}
function auditResume(resume = {}, targetSkills = []) {
  const rules = [
    ["contact", 10, true], ["summary", 10, true], ["education", 15, true],
    ["skills", 15, true], ["projects", 20, true], ["experience", 15, false],
    ["certifications", 5, false], ["links", 10, false]
  ];
  const sections = rules.map(([key, weight, required]) => ({
    key, weight, required,
    complete: Array.isArray(resume[key]) ? resume[key].some(Boolean) :
      typeof resume[key] === "string" && Boolean(resume[key].trim())
  }));
  const score = sections.reduce((sum, item) => sum + (item.complete ? item.weight : 0), 0);
  const text = rules.map(([key]) => String(resume[key] || "")).join(" ").toLowerCase();
  const keywords = uniqueSkills(targetSkills);
  const matchedKeywords = keywords.filter(keyword => text.includes(keyword));
  const missingKeywords = keywords.filter(keyword => !text.includes(keyword));
  return {
    score, grade: score >= 85 ? "strong" : score >= 65 ? "developing" : "needs_work",
    sections, missingRequired: sections.filter(item => item.required && !item.complete).map(item => item.key),
    keywordCoverage: keywords.length ? Math.round(matchedKeywords.length / keywords.length * 100) : 100,
    matchedKeywords, missingKeywords,
    recommendations: sections.filter(item => item.required && !item.complete).map(item => "Add the " + item.key + " section."),
    disclaimer: "This checklist is guidance, not an automated hiring or ATS guarantee."
  };
}
function buildCareerCenter(input = {}) {
  const profile = input.profile || {};
  const goals = Array.isArray(input.goals) ? input.goals : [];
  const tasks = Array.isArray(input.tasks) ? input.tasks : [];
  const sessions = Array.isArray(input.sessions) ? input.sessions : [];
  const opportunities = Array.isArray(input.opportunities) ? input.opportunities : [];
  const projects = Array.isArray(input.projects) ? input.projects : [];
  const matches = rankOpportunities(profile, opportunities).slice(0, 5);
  const readiness = assessReadiness(profile, {
    ...(input.activity || {}),
    goalCount: goals.filter(goal => goal.status === "active").length,
    practiceCount: sessions.length
  });
  const missingSkills = [...new Set(matches.flatMap(item => item.missingSkills))].slice(0, 12);
  const roadmap = buildRoadmap(missingSkills);
  const resumeReview = auditResume(input.resume || {}, missingSkills);
  const portfolioTools = require("./portfolioProfile");
  const skillGap = require("./skillGapReport").buildSkillGapReport(profile.skills || [], opportunities);
  const portfolio = {
    ...portfolioTools.summarizeProjects(projects),
    ...portfolioTools.scorePortfolio(input.resume || {}, projects)
  };
  const progression = require("./careerProgression").evaluateCareerProgress({
    profile: Boolean(profile.name && profile.email),
    resume: Boolean(input.resume?.summary && input.resume?.education),
    skills: uniqueSkills(profile.skills || []).length >= 3,
    project: projects.length > 0,
    application: Number(input.activity?.applicationCount || 0) > 0,
    interview: sessions.length > 0,
    offer: goals.some(goal => String(goal.status) === "completed")
  });
  const recommendations = require("./studentRecommendation").buildStudentRecommendations({
    readiness, skillGaps: skillGap.priorityGaps, resumeScore: resumeReview.score, goals, tasks
  });
  const resumeSummary = require("./resumeSummaryBuilder").buildResumeSummary(
    { ...profile, ...(input.resume || {}) }, projects
  );
  const portfolioHealth = require("./portfolioHealth").assessPortfolioHealth(projects);
  const keywordCoverage = require("./resumeKeywordCoverage").calculateKeywordCoverage(
    [input.resume?.summary, input.resume?.skills, input.resume?.projects].flat().join(" "),
    missingSkills
  );
  return {
    generatedAt: new Date().toISOString(),
    readiness, matches, missingSkills, roadmap, resumeReview,
    skillGapReport: skillGap, portfolio, portfolioHealth, keywordCoverage,
    progression, recommendations, resumeSummary,
    goals: goals.map(goal => ({
      ...goal,
      taskProgress: summarizeTasks(tasks.filter(task => task.goal_id === goal.id))
    })),
    taskProgress: summarizeTasks(tasks),
    practiceSummary: {
      sessions: sessions.length,
      averageScore: sessions.length
        ? Math.round(sessions.reduce((sum, item) => sum + Number(item.score || 0), 0) / sessions.length * 100) / 100
        : 0
    }
  };
}
module.exports = {
  SKILL_ALIASES, SKILL_GROUPS, WEIGHTS, cleanSkill, splitSkills, uniqueSkills,
  categorizeSkill, compareSkills, parseYear, scoreOpportunity, rankOpportunities,
  readinessChecks, assessReadiness, buildRoadmap, summarizeTasks, validateGoal,
  interviewPlan, scorePractice, auditResume, buildCareerCenter
};
