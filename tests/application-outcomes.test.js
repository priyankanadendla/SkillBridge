const {test}=require('node:test');const a=require('node:assert/strict');const {classifyOutcome}=require('../src/services/applicationOutcomes');
test('marks selected outcome final',()=>a.equal(classifyOutcome('selected').isFinal,true));
test('flags old no-response applications',()=>a.equal(classifyOutcome('no-response','2026-01-01','2026-01-10').needsFollowUp,true));
test('rejects unknown outcomes',()=>a.throws(()=>classifyOutcome('maybe'),RangeError));