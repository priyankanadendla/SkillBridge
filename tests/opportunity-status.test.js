const {test}=require('node:test');const a=require('node:assert/strict');const {canChangeOpportunityStatus,normalizeOpportunityStatus}=require('../src/services/opportunityStatus');
test('allows valid publishing lifecycle changes',()=>{a.equal(canChangeOpportunityStatus('Draft','Published'),true);a.equal(canChangeOpportunityStatus('Paused','Published'),true);});
test('keeps closed opportunities terminal',()=>a.equal(canChangeOpportunityStatus('Closed','Published'),false));
test('normalizes status labels',()=>a.equal(normalizeOpportunityStatus('published'),'Published'));