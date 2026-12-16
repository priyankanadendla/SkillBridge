const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseDate, deadlineStatus, sortByDeadline } = require("../src/services/deadlineUtils");
test("rejects malformed calendar dates", () => { assert.equal(parseDate("2027-02-30"),null); assert.equal(parseDate("27-02-01"),null); });
test("calculates remaining days from UTC day boundary", () => assert.equal(deadlineStatus("2027-01-03",new Date("2027-01-01T18:00:00Z")).daysRemaining,2));
test("labels expired and urgent deadlines", () => { assert.equal(deadlineStatus("2027-01-01",new Date("2027-01-02")).urgency,"expired"); assert.equal(deadlineStatus("2027-01-03",new Date("2027-01-01")).urgency,"critical"); });
test("sorts valid deadlines before missing values", () => assert.equal(sortByDeadline([{deadline:"invalid"},{deadline:"2027-01-01"}])[0].deadline,"2027-01-01"));
