function compareValues(left, right) {
  if (left == null && right != null) return 1;
  if (right == null && left != null) return -1;
  if (typeof left === "number" && typeof right === "number") return left - right;
  const a = left instanceof Date ? left.getTime() : left;
  const b = right instanceof Date ? right.getTime() : right;
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" });
}
function sortRecords(records = [], { field = "created_at", direction = "desc", selector } = {}) {
  if (!Array.isArray(records)) throw new TypeError("records must be an array");
  const sign = String(direction).toLowerCase() === "asc" ? 1 : -1;
  return records.map((value, index) => ({ value, index }))
    .sort((a, b) => (compareValues(selector ? selector(a.value) : a.value?.[field], selector ? selector(b.value) : b.value?.[field]) * sign) || a.index - b.index)
    .map(item => item.value);
}
module.exports = { sortRecords, compareValues };
