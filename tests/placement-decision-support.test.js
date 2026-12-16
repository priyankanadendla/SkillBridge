const test=require("node:test");
const assert=require("node:assert/strict");
const {buildStudentRecommendations}=require("../src/services/studentRecommendation");
const {buildGoalMilestones,summarizeGoalMilestones}=require("../src/services/careerGoalPlanner");
const {scoreJobFit}=require("../src/services/jobFitScorer");
const {forecastPlacements}=require("../src/services/placementForecast");
const {summarizeCohort}=require("../src/services/cohortAnalytics");
const {canReadDocument,assertDocumentAccess}=require("../src/services/documentAccessPolicy");
const {buildResumeSummary}=require("../src/services/resumeSummaryBuilder");
const {evaluateOfferDecision}=require("../src/services/offerAcceptance");
const {summarizeCompanyApplications}=require("../src/services/companyMetrics");
const {filterApplications}=require("../src/services/applicationFilter");
test("prioritizes readiness, skill and overdue task recommendations",()=>{
 const result=buildStudentRecommendations({readiness:{nextActions:[{key:"profile",label:"Complete profile",weight:10}]},skillGaps:[{skill:"sql",rolesDemanding:3}],resumeScore:40,goals:[],tasks:[]});
 assert.ok(result.some(item=>item.key==="skill:sql"));
 assert.ok(result.some(item=>item.key==="resume:review"));
});
test("builds dated goal milestones and summarizes progress",()=>{
 const rows=buildGoalMilestones({title:"Backend job",targetDate:"2030-12-31"},["Study Java","Build API"]);
 assert.equal(rows.length,2);
 assert.equal(summarizeGoalMilestones([{status:"completed"},{status:"not_started"}]).progressPercent,50);
});
test("scores job fit with eligibility explanations",()=>{
 const result=scoreJobFit({skills:"Java,SQL",graduation_year:2027,cgpa:8},{skills:"Java,SQL,AWS",minimum_graduation_year:2026,minimum_cgpa:7});
 assert.equal(result.eligible,true);
 assert.deepEqual(result.missingSkills,["aws"]);
});
test("forecasts selection range from historical cohorts",()=>{
 const result=forecastPlacements([{applications:100,selected:20}],50);
 assert.equal(result.expectedSelections,10);
 assert.ok(result.confidenceRange.upper>=result.confidenceRange.lower);
});
test("summarizes cohort profile and project coverage",()=>{
 const result=summarizeCohort([{cgpa:8,graduation_year:2027,skills:"Java,SQL",resumeUrl:"cv.pdf",projectCount:1},{cgpa:6,graduation_year:2027,skills:"Java"}]);
 assert.equal(result.students,2);
 assert.equal(result.withResume,1);
 assert.equal(result.medianCgpa,7);
});
test("enforces document ownership and admin review rights",()=>{
 assert.equal(canReadDocument({id:1,role:"student"},{user_id:1}),true);
 assert.equal(canReadDocument({id:2,role:"student"},{user_id:1}),false);
 assert.throws(()=>assertDocumentAccess({id:2,role:"student"},{user_id:1}),/permission/);
});
test("builds sanitized resume summaries and project highlights",()=>{
 const result=buildResumeSummary({name:"<Sam>",skills:["Java","SQL"]},[{title:"API",description:"Built service"}]);
 assert.equal(result.name,"Sam");
 assert.equal(result.projectHighlights.length,1);
});
test("evaluates offer decisions and company performance",()=>{
 assert.equal(evaluateOfferDecision({fixedPay:500000},{minimumFixedPay:600000}).suggestedDecision,"negotiate");
 assert.equal(summarizeCompanyApplications([{company:"A",status:"Selected"},{company:"A",status:"Rejected"}])[0].selectionRate,50);
});
test("filters application records by status, company and student",()=>{
 const rows=filterApplications([{status:"Selected",company:"Acme",user_id:1},{status:"Applied",company:"Beta",user_id:2}],{status:"Selected",studentId:1});
 assert.equal(rows.length,1);
});
