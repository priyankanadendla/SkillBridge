const { test } = require("node:test");
const assert = require("node:assert/strict");
const { compareOffers, recommendOffer } = require("../src/services/offerComparison");
test("ranks by estimated annual savings", () => {
  const rows = compareOffers([{ annualCtc: 900000, fixedPay: 600000, monthlyLivingCost: 30000 }, { annualCtc: 800000, fixedPay: 700000, monthlyLivingCost: 10000 }]);
  assert.equal(rows[0].annualCtc, 800000);
});
test("rejects negative compensation and fixed pay above CTC", () => {
  assert.throws(() => compareOffers([{ annualCtc: -1, fixedPay: 1 }]), RangeError);
  assert.throws(() => compareOffers([{ annualCtc: 100, fixedPay: 110 }]), /cannot exceed/);
});
test("does not mutate source order", () => {
  const rows = [{ annualCtc: 1, fixedPay: 1 }, { annualCtc: 2, fixedPay: 2 }];
  compareOffers(rows);
  assert.equal(rows[0].annualCtc, 1);
});
test("uses location preference when recommending an offer", () => {
  const result = recommendOffer([{ annualCtc: 900000, fixedPay: 600000, location: "Pune" }, { annualCtc: 800000, fixedPay: 500000, location: "Bengaluru" }], { location: "Bengaluru" });
  assert.equal(result.recommendation.location, "Bengaluru");
});
