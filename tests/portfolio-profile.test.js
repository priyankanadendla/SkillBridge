const test=require("node:test");
const assert=require("node:assert/strict");
const {normalizeProject,normalizeResumeProfile,scorePortfolio,summarizeProjects}=require("../src/services/portfolioProfile");
test("normalizes project fields and technologies",()=>{
 const project=normalizeProject({title:" Civic App ",description:"A community platform",technologies:"Node.js, SQL, Node.js",repositoryUrl:"https://github.com/example/project"});
 assert.equal(project.title,"Civic App");
 assert.deepEqual(project.technologies,["node.js","sql"]);
 assert.equal(project.repositoryUrl,"https://github.com/example/project");
});
test("rejects missing project content and unsafe URLs",()=>{
 assert.throws(()=>normalizeProject({title:"Project"}),/description/);
 assert.throws(()=>normalizeProject({title:"Project",description:"Details",demoUrl:"javascript:alert(1)"}),/HTTPS URL/);
});
test("normalizes resume profile sections and external links",()=>{
 const profile=normalizeResumeProfile({summary:"Student developer",education:"B.Tech IT",skills:["Java","SQL"],links:["https://github.com/example"]});
 assert.equal(profile.summary,"Student developer");
 assert.equal(profile.links.length,1);
});
test("scores portfolio completeness and summarizes projects",()=>{
 const profile={summary:"Summary",education:"B.Tech",skills:["Java","SQL","Git"],experience:"Internship"};
 const projects=[{repository_url:"https://github.com/example/app",technologies:["Java"]},{demo_url:"https://example.com",technologies:["SQL"]}];
 assert.equal(scorePortfolio(profile,projects).score,100);
 assert.equal(summarizeProjects(projects).count,2);
});
