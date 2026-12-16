const EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);
const MIME = new Set(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);
function validateResume(file, { maxBytes = 5 * 1024 * 1024 } = {}) {
  const name = String(file?.name || "").trim();
  const extension = name.toLowerCase().match(/\.[^.]+$/)?.[0] || "";
  const mimeType = String(file?.mimeType || "").toLowerCase();
  const size = Number(file?.size);
  const errors = [];
  if (!name || name.length > 180) errors.push("INVALID_NAME");
  if (!EXTENSIONS.has(extension)) errors.push("UNSUPPORTED_EXTENSION");
  if (!MIME.has(mimeType)) errors.push("UNSUPPORTED_MIME");
  if (!Number.isSafeInteger(size) || size <= 0 || size > maxBytes) errors.push("INVALID_SIZE");
  return { valid: errors.length === 0, errors, extension, mimeType,
    sizeBytes: Number.isSafeInteger(size) ? size : null,
    maxBytes, displayName: name.slice(0, 180) };
}
module.exports = { validateResume, EXTENSIONS, MIME };
