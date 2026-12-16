const SORTS = new Set(["created_at", "deadline", "title", "company"]);
const TYPES = new Set(["Job", "Internship"]);
const MODES = new Set(["Remote", "Hybrid", "On-site"]);
function parseOpportunityFilters(query = {}) {
  const rawQuery = String(query.q || "").trim();
  const type = TYPES.has(query.type) ? query.type : null;
  const mode = MODES.has(query.mode) ? query.mode : null;
  const sort = SORTS.has(query.sort) ? query.sort : "created_at";
  const direction = String(query.direction).toLowerCase() === "asc" ? "ASC" : "DESC";
  const page = Math.max(1, Math.trunc(Number(query.page) || 1));
  const limit = Math.min(100, Math.max(1, Math.trunc(Number(query.limit) || 20)));
  return { q: rawQuery.slice(0, 120), type, mode, sort, direction, page, limit,
    offset: (page - 1) * limit };
}
module.exports = { parseOpportunityFilters, SORTS, TYPES, MODES };
