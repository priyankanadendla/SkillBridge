const ALIASES = Object.freeze({
  js: "javascript", node: "node.js", nodejs: "node.js",
  postgres: "postgresql", py: "python", "react.js": "react", "c++": "cpp"
});
function normalizeSkill(value) {
  const key = String(value ?? "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
  return ALIASES[key] || key;
}
function parseSkills(value) {
  const values = Array.isArray(value)
    ? value.flatMap(item => String(item ?? "").split(/[,;|]+/))
    : String(value ?? "").split(/[,;|]+/);
  return [...new Set(values.map(normalizeSkill).filter(Boolean))].sort();
}
function compareSkills(required, provided) {
  const have = new Set(parseSkills(provided));
  const need = parseSkills(required);
  const matched = need.filter(skill => have.has(skill));
  const missing = need.filter(skill => !have.has(skill));
  return { matched, missing, score: need.length ? Math.round(matched.length / need.length * 100) : 0 };
}
function groupSkills(skills) {
  return parseSkills(skills).reduce((groups, skill) => {
    const category = /^(html|css|react|angular|vue)$/.test(skill) ? "frontend" :
      /^(java|javascript|python|cpp|c)$/.test(skill) ? "programming" :
      /^(sql|mysql|postgresql|mongodb|excel|power bi)$/.test(skill) ? "data" : "other";
    (groups[category] ||= []).push(skill);
    return groups;
  }, {});
}
module.exports = { normalizeSkill, parseSkills, compareSkills, groupSkills, ALIASES };
