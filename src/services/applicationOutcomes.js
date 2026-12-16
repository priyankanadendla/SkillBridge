const OUTCOMES=Object.freeze(['selected','rejected','withdrawn','on-hold','in-progress','no-response']);
function classifyOutcome(status,updatedAt,now=new Date()) {
 const normalized=String(status||'').trim().toLowerCase();
 if(!OUTCOMES.includes(normalized)) throw new RangeError('Unsupported application outcome');
 const ageDays=updatedAt?Math.max(0,Math.floor((new Date(now)-new Date(updatedAt))/86400000)):null;
 return {outcome:normalized,isFinal:['selected','rejected','withdrawn'].includes(normalized),ageDays,needsFollowUp:normalized==='on-hold'||normalized==='no-response'&&ageDays!==null&&ageDays>=7};
}
module.exports={OUTCOMES,classifyOutcome};