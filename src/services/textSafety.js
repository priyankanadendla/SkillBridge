function normalizeText(value, { maxLength = 500, collapseWhitespace = true, allowNewlines = false } = {}) {
  const limit = Number.isInteger(maxLength) && maxLength >= 0 ? maxLength : 500;
  let text = String(value ?? "").normalize("NFKC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (!allowNewlines) text = text.replace(/\r?\n/g, " ");
  if (collapseWhitespace) {
    text = allowNewlines
      ? text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n")
      : text.replace(/\s+/g, " ");
  }
  text = text.trim();
  return {
    value: text.slice(0, limit),
    truncated: text.length > limit,
    length: Math.min(text.length, limit),
    originalLength: text.length
  };
}
function safeExcerpt(value, maxLength = 160) {
  const result = normalizeText(value, { maxLength, collapseWhitespace: true });
  return result.value + (result.truncated ? "…" : "");
}
module.exports = { normalizeText, safeExcerpt };
