const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeCompensation, formatCompensation } = require("../src/services/compensationUtils");
test("normalizes common Indian salary formats", () => assert.deepEqual(normalizeCompensation("₹15,000 / month").amount, 15000));
test("keeps unknown values safely", () => assert.equal(normalizeCompensation("Negotiable").amount, null));
test("calculates normalized annual compensation", () => assert.equal(normalizeCompensation("INR 15,000 monthly").normalizedAnnualAmount, 180000));
test("formats annual and monthly compensation", () => assert.equal(formatCompensation({ amount: 15000, period: "monthly" }), "₹15,000 / month"));
test("rejects invalid currency and amount", () => assert.throws(() => formatCompensation({ amount: -1 }), RangeError));
