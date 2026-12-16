const {test}=require('node:test'); const a=require('node:assert/strict'); const {calculateEngagement}=require('../src/services/studentEngagement');
test('rewards recent meaningful activity',()=>a.equal(calculateEngagement({logins:10,applications:5,daysSinceLastActive:2}).level,'high'));
test('flags inactive students',()=>a.equal(calculateEngagement({daysSinceLastActive:45}).needsOutreach,true));
test('caps score at 100',()=>a.equal(calculateEngagement({logins:1000}).score,100));