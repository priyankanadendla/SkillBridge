const { test } = require("node:test");
const assert = require("node:assert/strict");
const { addResumeVersion, latestResumeVersion, compareResumeVersions } = require("../src/services/resumeVersioning");
test("increments resume version", () => assert.equal(addResumeVersion([{ version: 2 }], { fileName: "cv.pdf", createdAt: "2026-01-01" }).at(-1).version, 3));
test("finds latest version", () => assert.equal(latestResumeVersion([{ version: 1 }, { version: 4 }]).version, 4));
test("rejects missing metadata", () => assert.throws(() => addResumeVersion([], { fileName: "cv.pdf" }), TypeError));
test("validates optional file size", () => assert.throws(() => addResumeVersion([], { fileName: "cv.pdf", createdAt: "2026-01-01", sizeBytes: -1 }), RangeError));
test("compares version metadata", () => assert.equal(compareResumeVersions({ version: 1, fileName: "old.pdf", createdAt: "2026-01-01" }, { version: 2, fileName: "new.pdf", createdAt: "2026-02-01" }).fileChanged, true));
