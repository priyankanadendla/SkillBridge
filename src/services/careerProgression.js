const LEVELS = Object.freeze(["exploring", "preparing", "applying", "interviewing", "offer_stage", "placed"]);
const REQUIREMENTS = Object.freeze({
  exploring: ["profile"], preparing: ["profile", "resume", "skills"],
  applying: ["profile", "resume", "skills", "project"],
  interviewing: ["profile", "resume", "skills", "project", "application"],
  offer_stage: ["profile", "resume", "skills", "project", "application", "interview"],
  placed: ["profile", "resume", "skills", "project", "application", "interview", "offer"]
});
function evaluateCareerProgress(evidence = {}) {
  const achieved = [];
  for (const level of LEVELS) {
    if (REQUIREMENTS[level].every(key => Boolean(evidence[key]))) achieved.push(level);
    else break;
  }
  const current = achieved.at(-1) || "exploring";
  const nextIndex = Math.min(LEVELS.indexOf(current) + 1, LEVELS.length - 1);
  const next = current === "placed" ? null : LEVELS[nextIndex];
  const missing = next ? REQUIREMENTS[next].filter(key => !evidence[key]) : [];
  return { current, achieved, next, missingEvidence: missing,
    completionPercent: Math.round(achieved.length / LEVELS.length * 100) };
}
function compareProgress(previous = {}, current = {}) {
  const before = evaluateCareerProgress(previous), after = evaluateCareerProgress(current);
  return { previousLevel: before.current, currentLevel: after.current,
    advanced: LEVELS.indexOf(after.current) > LEVELS.indexOf(before.current),
    newlyCompleted: after.achieved.filter(level => !before.achieved.includes(level)) };
}
module.exports = { LEVELS, REQUIREMENTS, evaluateCareerProgress, compareProgress };
