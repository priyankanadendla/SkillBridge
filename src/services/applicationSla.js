function evaluateApplicationSla(application,now=new Date(),targetHours=72) {
 if(!application||!application.createdAt) throw new TypeError('Application creation date is required');
 const created=Date.parse(application.createdAt),current=new Date(now).getTime();
 if(!Number.isFinite(created)||!Number.isFinite(current)||!Number.isFinite(targetHours)||targetHours<0) throw new RangeError('Invalid SLA input');
 const elapsed=Math.max(0,(current-created)/3600000),resolved=Boolean(application.reviewedAt);
 return {elapsedHours:Math.round(elapsed*100)/100,targetHours,resolved,overdue:!resolved&&elapsed>targetHours,remainingHours:resolved?0:Math.max(0,Math.round((targetHours-elapsed)*100)/100)};
}
module.exports={evaluateApplicationSla};