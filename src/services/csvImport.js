function normalizeHeader(value) {
  return String(value ?? "").trim().replace(/^\uFEFF/, "").toLowerCase();
}
function validateCsvRows(rows, requiredHeaders = [], options = {}) {
  if (!Array.isArray(rows) || !rows.length) return { valid: false, errors: ["EMPTY_FILE"] };
  if (!Array.isArray(rows[0])) return { valid: false, errors: ["INVALID_HEADER_ROW"] };
  const headers = rows[0].map(normalizeHeader);
  const duplicates = [...new Set(headers.filter((value, index) => value && headers.indexOf(value) !== index))];
  const required = requiredHeaders.map(normalizeHeader);
  const missing = required.filter(value => !headers.includes(value));
  const malformed = [];
  const emptyRows = [];
  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index];
    if (!Array.isArray(row) || row.length !== headers.length) malformed.push(index + 1);
    else if (row.every(value => String(value ?? "").trim() === "")) emptyRows.push(index + 1);
  }
  const errors = missing.map(value => "MISSING_HEADER:" + value);
  if (duplicates.length) errors.push("DUPLICATE_HEADERS:" + duplicates.join(","));
  if (malformed.length) errors.push("INVALID_ROW_WIDTH:" + malformed.join(","));
  if (rows.length - 1 > (options.maxRows || 10000)) errors.push("ROW_LIMIT_EXCEEDED");
  return { valid: errors.length === 0, headers, missingHeaders: missing, duplicateHeaders: duplicates, malformedRows: malformed, emptyRows, errors, dataRows: rows.length - 1 };
}
function mapCsvRows(rows, requiredHeaders = []) {
  const validation = validateCsvRows(rows, requiredHeaders);
  if (!validation.valid) throw new Error(validation.errors.join(";"));
  return rows.slice(1).filter(row => row.some(value => String(value ?? "").trim()))
    .map(row => Object.fromEntries(validation.headers.map((header, index) => [header, String(row[index] ?? "").trim()])));
}
module.exports = { validateCsvRows, normalizeHeader, mapCsvRows };
