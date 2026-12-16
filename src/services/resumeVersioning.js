function validateEntry(entry = {}) {
  const fileName = String(entry.fileName ?? "").trim();
  const createdAt = new Date(entry.createdAt);
  if (!fileName || fileName.length > 255 || Number.isNaN(createdAt.getTime())) {
    throw new TypeError("A file name and valid creation date are required");
  }
  const sizeBytes = entry.sizeBytes == null ? null : Number(entry.sizeBytes);
  if (sizeBytes !== null && (!Number.isSafeInteger(sizeBytes) || sizeBytes < 0)) {
    throw new RangeError("sizeBytes must be a non-negative integer");
  }
  return { ...entry, fileName, createdAt: createdAt.toISOString(), sizeBytes };
}
function addResumeVersion(history = [], entry = {}) {
  if (!Array.isArray(history)) throw new TypeError("resume history must be an array");
  const normalized = validateEntry(entry);
  const version = history.reduce((max, item) => Math.max(max, Number(item.version) || 0), 0) + 1;
  return [...history, { ...normalized, version }];
}
function latestResumeVersion(history = []) {
  return [...history].sort((a, b) => (Number(b.version) || 0) - (Number(a.version) || 0))[0] || null;
}
function compareResumeVersions(left, right) {
  if (!left || !right) throw new TypeError("two resume versions are required");
  return {
    versionDelta: Number(right.version) - Number(left.version),
    fileChanged: left.fileName !== right.fileName,
    createdAtDeltaMs: Date.parse(right.createdAt) - Date.parse(left.createdAt)
  };
}
module.exports = { addResumeVersion, latestResumeVersion, validateEntry, compareResumeVersions };
