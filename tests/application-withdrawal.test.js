const {test}=require('node:test');const a=require('node:assert/strict');const {evaluateWithdrawal}=require('../src/services/applicationWithdrawal');
test('allows active application withdrawal',()=>a.equal(evaluateWithdrawal({status:'applied',now:'2026-01-01'}).allowed,true));
test('blocks final statuses',()=>a.equal(evaluateWithdrawal({status:'offer-accepted',now:'2026-01-01'}).allowed,false));
test('blocks withdrawal after deadline',()=>a.equal(evaluateWithdrawal({status:'applied',withdrawalDeadline:'2025-01-01',now:'2026-01-01'}).reasons[0],'WITHDRAWAL_DEADLINE_PASSED'));