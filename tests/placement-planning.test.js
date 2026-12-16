const test=require("node:test");
const assert=require("node:assert/strict");
const {evaluatePlacementProfile}=require("../src/services/placementScorecard");
const {buildStudentTimeline}=require("../src/services/studentTimeline");
const {rankOffers}=require("../src/services/offerDecision");
const {allocateCandidates}=require("../src/services/driveCapacityPlanner");
const {allocateStudents}=require("../src/services/mentorAllocation");
const {evaluateCareerProgress}=require("../src/services/careerProgression");
test("scores placement profiles using weighted criteria",()=>{
 const result=evaluatePlacementProfile({academics:4,technicalSkills:5,projects:4,communication:3,experience:2});
 assert.ok(result.weightedScore>70);
 assert.equal(result.band,"medium");
});
test("rejects invalid scorecard weights and scores",()=>{
 assert.throws(()=>evaluatePlacementProfile({academics:5}),/between 1 and 5/);
});
test("builds a safe newest-first student timeline",()=>{
 const result=buildStudentTimeline([{type:"application_submitted",at:"2027-01-01"},{type:"task_completed",at:"2027-01-02"}]);
 assert.equal(result[0].type,"task_completed");
 assert.equal(buildStudentTimeline([{type:"unknown",at:"2027-01-01"}]).length,0);
});
test("ranks offers using savings and preferences",()=>{
 const result=rankOffers([{fixedPay:600000,variablePay:100000,monthlyLivingCost:10000,location:"Pune"},{fixedPay:500000,variablePay:50000,monthlyLivingCost:5000,location:"Bengaluru"}],{preferredLocation:"Bengaluru"});
 assert.ok(result.length===2);
 assert.equal(result[0].location,"Pune");
});
test("allocates candidates by priority and returns waitlist",()=>{
 const result=allocateCandidates([{id:1,priority:1},{id:2,priority:9},{id:3,priority:2}],2);
 assert.equal(result.allocated[0].id,2);
 assert.equal(result.waitlisted.length,1);
});
test("balances mentor assignments and respects capacity",()=>{
 const result=allocateStudents([{id:"s1"},{id:"s2"},{id:"s3"}],[{id:"m1",capacity:2},{id:"m2",capacity:1}]);
 assert.equal(result.assignments.length,3);
 assert.equal(result.unassigned.length,0);
});
test("identifies career progression and newly achieved levels",()=>{
 const result=evaluateCareerProgress({profile:true,resume:true,skills:true,project:true,application:true});
 assert.equal(result.current,"interviewing");
 assert.equal(result.next,"offer_stage");
});
