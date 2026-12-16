function buildEmailTemplateData({student={},opportunity={},application={}}={}) {
 const safe=value=>String(value??'').replace(/[<>]/g,'').trim();
 return {studentName:safe(student.name)||'Student',opportunityTitle:safe(opportunity.title)||'Opportunity',companyName:safe(opportunity.companyName)||'Company',applicationReference:safe(application.reference),status:safe(application.status),hasReference:Boolean(application.reference)};
}
module.exports={buildEmailTemplateData};