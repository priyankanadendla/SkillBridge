const test=require("node:test");
const assert=require("node:assert/strict");
const {buildPlacementFunnel,compareFunnelPeriods}=require("../src/services/placementFunnel");
test("builds a placement funnel from application states",()=>{
 const result=buildPlacementFunnel([{status:"Applied"},{status:"Under Review"},{status:"Shortlisted"},{status:"Selected"},{status:"Rejected"}]);
 assert.equal(result.total,5);
 assert.equal(result.selectedRate,20);
 assert.equal(result.decisionRate,40);
 assert.equal(result.stages[2].count,2);
});
test("handles an empty placement cohort",()=>{
 const result=buildPlacementFunnel([]);
 assert.equal(result.selectedRate,0);
 assert.equal(result.total,0);
});
test("compares current and previous periods",()=>{
 const result=compareFunnelPeriods([{status:"Selected"},{status:"Applied"}],[{status:"Applied"},{status:"Applied"}]);
 assert.equal(result.selectedRateChange,50);
 assert.equal(result.applicationVolumeChange,0);
});
test("rejects non-array input",()=>assert.throws(()=>buildPlacementFunnel({}),/array/));
