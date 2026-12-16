function validateApplicationNote(value, { maxLength = 2000, allowNewlines = true } = {}) {
  const text = String(value ?? "").normalize("NFKC").trim();
  const errors = [];
  if (!text) errors.push("NOTE_REQUIRED");
  if (text.length > maxLength) errors.push("NOTE_TOO_LONG");
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) errors.push("CONTROL_CHARACTERS_NOT_ALLOWED");
  if (!allowNewlines && /[\r\n]/.test(text)) errors.push("NEWLINES_NOT_ALLOWED");
  return { valid: errors.length === 0, errors, value: text.slice(0, maxLength),
    length: Math.min(text.length, maxLength), truncated: text.length > maxLength };
}
module.exports = { validateApplicationNote };
