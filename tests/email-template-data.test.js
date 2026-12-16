const {test}=require('node:test');const a=require('node:assert/strict');const {buildEmailTemplateData}=require('../src/services/emailTemplateData');
test('builds template data with sanitized text',()=>a.equal(buildEmailTemplateData({student:{name:'<Sam>'}}).studentName,'Sam'));
test('provides safe fallbacks',()=>a.equal(buildEmailTemplateData({}).opportunityTitle,'Opportunity'));
test('marks reference availability',()=>a.equal(buildEmailTemplateData({application:{reference:'APP-1'}}).hasReference,true));