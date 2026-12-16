const { test } = require("node:test");
const assert = require("node:assert/strict");
const { assignCohort, groupStudentsByCohort, summarizeCohorts } = require("../src/services/studentCohort");
test("creates normalized cohort keys", () => assert.equal(assignCohort({graduationYear:"2027",department:"it"}).key,"2027-IT"));
test("groups students by cohort", () => assert.equal(groupStudentsByCohort([{graduationYear:2027,department:"IT"},{graduationYear:2027,department:"IT"}])["2027-IT"].length,2));
test("rejects missing department", () => assert.throws(() => assignCohort({graduationYear:2027}),TypeError));
test("supports database graduation year field", () => assert.equal(assignCohort({graduation_year:2028,department:"CSE"}).key,"2028-CSE"));
test("summarizes cohort sizes", () => assert.equal(summarizeCohorts([{graduationYear:2027,department:"IT"}])[0].size,1));
