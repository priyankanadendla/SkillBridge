const {test}=require('node:test');const a=require('node:assert/strict');const {buildPreparationPlan}=require('../src/services/interviewPreparation');
test('tracks completed preparation topics',()=>a.equal(buildPreparationPlan('SDE',['company-research']).completionPercent,20));
test('lists remaining topics',()=>a.equal(buildPreparationPlan('Dev',[]).remaining.length,5));
test('trims role name',()=>a.equal(buildPreparationPlan(' SDE ').role,'SDE'));