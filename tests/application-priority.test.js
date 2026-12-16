const {test}=require('node:test');const a=require('node:assert/strict');const {scoreApplication,rankApplications}=require('../src/services/applicationPriority');
test('adds urgency to fit score',()=>a.equal(scoreApplication({matchPercent:80,daysUntilDeadline:1}).score,88));
test('ranks highest score first',()=>a.equal(rankApplications([{matchPercent:20},{matchPercent:90}])[0].item.matchPercent,90));
test('rejects invalid fit percentages',()=>a.throws(()=>scoreApplication({matchPercent:120}),RangeError));