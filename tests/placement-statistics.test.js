const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculatePlacementStatistics } = require("../src/services/placementStatistics");
test("calculates selection and rejection rates", () => { const result=calculatePlacementStatistics([{status:"selected"},{status:"rejected"},{status:"pending"}]); assert.equal(result.selectionRate,33.33); assert.equal(result.pending,1); });
test("handles an empty cohort", () => assert.equal(calculatePlacementStatistics([]).selectionRate,0));
test("counts statuses without case sensitivity", () => assert.equal(calculatePlacementStatistics([{status:"SELECTED"}]).selected,1));
test("groups company selection performance", () => {
  const result=calculatePlacementStatistics([{status:"Selected",company:"A"},{status:"Rejected",company:"A"}]);
  assert.equal(result.byCompany[0].selectionRate,50);
});
test("counts unique students and opportunities", () => {
  const result=calculatePlacementStatistics([{status:"Applied",user_id:1,opportunity_id:9},{status:"Applied",user_id:2,opportunity_id:9}],[{id:9}]);
  assert.equal(result.totalStudents,2);
  assert.equal(result.totalOpportunities,1);
});
