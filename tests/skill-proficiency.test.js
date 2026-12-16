const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeProficiencies, proficiencySummary } = require("../src/services/skillProficiency");
test("normalizes skill names and levels", () => assert.equal(normalizeProficiencies([{skill:" Java ",level:"Advanced"}])[0].skill,"java"));
test("ignores unsupported levels", () => assert.equal(normalizeProficiencies([{skill:"SQL",level:"master"}]).length,0));
test("keeps the latest entry for duplicate skill", () => assert.equal(normalizeProficiencies([{skill:"Java",level:"beginner"},{skill:"Java",level:"expert"}])[0].level,"expert"));
test("summarizes proficiency levels", () => assert.equal(proficiencySummary([{skill:"Java",level:"advanced"}]).averageRank,3));
test("rejects a non-array input", () => assert.throws(() => normalizeProficiencies({}),/array/));
