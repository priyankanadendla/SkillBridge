const {test}=require('node:test');const a=require('node:assert/strict');const {evaluateGoals}=require('../src/services/studentGoals');
test('calculates capped goal progress',()=>a.equal(evaluateGoals([{title:'Apply',target:10,current:12}]).goals[0].progress,100));
test('summarizes completed goals',()=>a.equal(evaluateGoals([{target:2,current:2},{target:4,current:1}]).completed,1));
test('rejects invalid targets',()=>a.throws(()=>evaluateGoals([{target:0,current:1}]),RangeError));