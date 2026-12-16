const { test } = require("node:test");
const assert = require("node:assert/strict");
const { matchMentors, calculateMentorFit } = require("../src/services/mentorMatching");
test("ranks mentors by overlapping skills", () => assert.equal(matchMentors({ skills: ["Java"] }, [{ name: "A", skills: ["SQL"] }, { name: "B", skills: ["Java"] }])[0].mentor.name, "B"));
test("returns normalized matched skill names", () => assert.deepEqual(matchMentors({ skills: ["JS"] }, [{ skills: ["JS", "SQL"] }])[0].matchedSkills, ["js"]));
test("handles mentors with no skills", () => assert.equal(matchMentors({}, [{ skills: [] }])[0].matchPercent, 0));
test("accounts for availability and minimum matching thresholds", () => {
  const rows = matchMentors({ skills: ["java"] }, [{ name: "Offline", skills: ["java"], available: false }, { name: "Online", skills: ["java"] }], { minimumMatch: 50 });
  assert.equal(rows[0].mentor.name, "Online");
  assert.equal(rows.length, 2);
});
test("calculates both mentor coverage and student coverage", () => assert.equal(calculateMentorFit(["java", "sql"], ["java"]).studentCoveragePercent, 50));
