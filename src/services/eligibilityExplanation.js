function explainEligibility(student={},opportunity={}) {
 const reasons=[]; const min=Number(opportunity.minCgpa);
 if(Number.isFinite(min)&&Number(student.cgpa)<min) reasons.push({code:'CGPA_BELOW_MINIMUM',message:'Minimum CGPA requirement is not met'});
 const required=(opportunity.requiredSkills||[]).map(x=>String(x).toLowerCase());
 const owned=new Set((student.skills||[]).map(x=>String(x).toLowerCase()));
 const missing=required.filter(x=>!owned.has(x));
 if(missing.length) reasons.push({code:'SKILLS_MISSING',message:'Required skills are missing',details:missing});
 if(opportunity.active===false) reasons.push({code:'OPPORTUNITY_INACTIVE',message:'Opportunity is inactive'});
 return {eligible:reasons.length===0,reasons};
}
module.exports={explainEligibility};