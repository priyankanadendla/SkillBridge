const NON_WITHDRAWABLE=new Set(['rejected','withdrawn','offer-accepted','joined']);
function evaluateWithdrawal(application={}) {
 const status=String(application.status||'').trim().toLowerCase();
 const deadline=application.withdrawalDeadline?Date.parse(application.withdrawalDeadline):Infinity;
 const now=application.now?Date.parse(application.now):Date.now();
 const reasons=[];
 if(!status) reasons.push('STATUS_MISSING');
 if(NON_WITHDRAWABLE.has(status)) reasons.push('STATUS_FINAL');
 if(Number.isFinite(deadline)&&Number.isFinite(now)&&now>deadline) reasons.push('WITHDRAWAL_DEADLINE_PASSED');
 return {allowed:reasons.length===0,reasons};
}
module.exports={NON_WITHDRAWABLE,evaluateWithdrawal};