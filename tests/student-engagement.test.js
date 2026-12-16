const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculateEngagement, segmentStudents } = require("../src/services/studentEngagement");
test("rewards recent meaningful activity", () => assert.equal(calculateEngagement({ logins: 10, applications: 5, daysSinceLastActive: 2 }).level, "high"));
test("flags inactive students", () => assert.equal(calculateEngagement({ daysSinceLastActive: 45 }).needsOutreach, true));
test("caps score at one hundred", () => assert.equal(calculateEngagement({ logins: 1000 }).score, 100));
test("returns engagement recommendations", () => assert.ok(calculateEngagement({}).recommendations.length > 0));
test("segments students from lowest engagement first", () => {
  const rows = segmentStudents([{ id: "active", activity: { logins: 20 } }, { id: "inactive", activity: {} }]);
  assert.equal(rows[0].id, "inactive");
});
