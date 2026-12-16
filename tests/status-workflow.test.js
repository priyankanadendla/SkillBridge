const {test}=require('node:test');const a=require('node:assert/strict');const {canTransition,transitionResult}=require('../src/services/statusWorkflow');
test('allows forward workflow transitions',()=>{a.equal(canTransition('Applied','Under Review'),true);a.equal(canTransition('Shortlisted','Selected'),true);});
test('blocks terminal and backward transitions',()=>{a.equal(canTransition('Selected','Applied'),false);a.equal(canTransition('Rejected','Selected'),false);});
test('treats same status as idempotent',()=>a.equal(transitionResult('Applied','Applied').unchanged,true));