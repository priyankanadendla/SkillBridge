const { test } = require("node:test");
const assert = require("node:assert/strict");
const { formatDateInTimeZone, toUtcIso, startOfDayInTimeZone } = require("../src/services/timezoneUtils");
test("formats valid dates in the requested timezone", () => assert.equal(typeof formatDateInTimeZone("2027-01-01T10:00:00Z","Asia/Kolkata"),"string"));
test("returns null for invalid dates", () => { assert.equal(toUtcIso("invalid"),null); assert.equal(formatDateInTimeZone("invalid"),null); });
test("converts valid dates to UTC ISO", () => assert.equal(toUtcIso("2027-01-01"),"2027-01-01T00:00:00.000Z"));
test("returns a local calendar day for valid zones", () => assert.equal(startOfDayInTimeZone("2027-01-01T10:00:00Z","Asia/Kolkata"),"2027-01-01"));
