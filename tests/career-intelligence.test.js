const test=require("node:test");
const assert=require("node:assert/strict");
const {buildCareerRoadmap}=require("../src/services/careerRoadmapPlanner");
const {buildSkillGapReport}=require("../src/services/skillGapReport");
const {scoreInterviewScorecard}=require("../src/services/interviewScorecard");
const {assessPortfolioHealth}=require("../src/services/portfolioHealth");
const {searchOpportunities}=require("../src/services/opportunitySearchEngine");
const {assignMentor}=require("../src/services/mentorCapacityPlanner");
const {allocateDriveSlots,validateDrive}=require("../src/services/drivePlanner");
const {calculateKeywordCoverage}=require("../src/services/resumeKeywordCoverage");
const {calculateActivityMetrics}=require("../src/services/studentActivityMetrics");
const {buildApplicationFunnel}=require("../src/services/applicationFunnelAnalytics");
test("orders roadmap tasks by prerequisites and rejects dependency cycles",()=>{
 const plan=buildCareerRoadmap([{id:"2",title:"Build API",skill:"node",hours:4,prerequisites:["1"]},{id:"1",title:"Learn JS",skill:"js",hours:3}],{hoursPerWeek:5,startDate:"2027-01-01"});
 assert.equal(plan.tasks[0].id,"1");
 assert.equal(plan.estimatedWeeks,2);
 assert.throws(()=>buildCareerRoadmap([{id:"a",title:"A",skill:"x",hours:1,prerequisites:["b"]},{id:"b",title:"B",skill:"x",hours:1,prerequisites:["a"]}]),/cycle/);
});
test("ranks recurring skill gaps across opportunities",()=>{
 const result=buildSkillGapReport(["Java"],[{id:1,title:"Role A",skills:["Java","SQL"]},{id:2,title:"Role B",skills:["SQL","AWS"]}]);
 assert.equal(result.priorityGaps[0].skill,"sql");
 assert.equal(result.totalRoles,2);
});
test("calculates weighted interview scorecard decisions",()=>{
 const result=scoreInterviewScorecard({technical:5,communication:4,problemSolving:4,ownership:4,learningAgility:5});
 assert.equal(result.decision,"strong_yes");
 assert.ok(result.score>80);
});
test("scores portfolio completeness and missing project evidence",()=>{
 const result=assessPortfolioHealth([{title:"App",description:"A useful project description with more than twenty words to explain the architecture, problem, implementation, testing, deployment, users, accessibility and measurable result.",technologies:["Node","SQL"],repository_url:"https://github.com/x/y",demo_url:"https://example.com",outcomes:"Improved the workflow, reduced manual work for students and increased completion rates across several repeated user tasks."}]);
 assert.equal(result.projectCount,1);
 assert.equal(result.reports[0].grade,"strong");
});
test("searches opportunities by weighted title, skill and description terms",()=>{
 const result=searchOpportunities([{title:"Java Developer",skills:["Java"],description:"Build APIs"},{title:"Designer",skills:["Figma"]}],"Java");
 assert.equal(result[0].title,"Java Developer");
 assert.equal(result.length,1);
});
test("assigns a mentor with capacity and matching expertise",()=>{
 const result=assignMentor([{id:"m1",capacity:2,assigned:1,skills:["Java"]},{id:"m2",capacity:1,assigned:1,skills:["Java","SQL"]}],["Java"]);
 assert.equal(result.assigned,true);
 assert.equal(result.mentor.id,"m1");
});
test("validates drive details and allocates waitlisted students",()=>{
 assert.equal(validateDrive({name:"Drive",capacity:2,startsAt:"2030-01-02",endsAt:"2030-01-03"}).valid,true);
 const allocation=allocateDriveSlots([{id:1},{id:2},{id:3}],2);
 assert.equal(allocation.waitlisted.length,1);
});
test("calculates resume keyword coverage",()=>{
 assert.equal(calculateKeywordCoverage("Java and SQL projects",["Java","SQL","AWS"]).coveragePercent,67);
});
test("calculates activity streaks and application funnel conversion",()=>{
 const activity=calculateActivityMetrics([{type:"login",at:"2027-01-01"},{type:"apply",at:"2027-01-02"}],"2027-01-02");
 assert.equal(activity.currentStreak,2);
 assert.equal(buildApplicationFunnel([{status:"Applied"},{status:"Selected"}]).selectedRate,50);
});
