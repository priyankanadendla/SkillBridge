const { test } = require("node:test");
const assert = require("node:assert/strict");
const { scoreApplication, rankApplications } = require("../src/services/applicationPriority");
test("adds urgency points to the fit score", () => assert.equal(scoreApplication({ matchPercent: 80, daysUntilDeadline: 1 }).score, 88));
test("ranks the highest score first", () => assert.equal(rankApplications([{ matchPercent: 20 }, { matchPercent: 90, daysUntilDeadline: 1 }])[0].item.matchPercent, 90));
test("rejects invalid fit percentages and NaN deadlines", () => {
  assert.throws(() => scoreApplication({ matchPercent: 120 }), RangeError);
  assert.throws(() => scoreApplication({ matchPercent: 20, daysUntilDeadline: "soon" }), RangeError);
});
test("filters by priority without changing original items", () => {
  const rows = [{ matchPercent: 90, daysUntilDeadline: 1 }, { matchPercent: 10 }];
  assert.equal(rankApplications(rows, { priorities: ["high"] }).length, 1);
  assert.equal(rows.length, 2);
});
