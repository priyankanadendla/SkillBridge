function scoreApplication(application={}) {
 const fit=Number(application.matchPercent??0),days=Number(application.daysUntilDeadline??Infinity);
 if(!Number.isFinite(fit)||fit<0||fit>100) throw new RangeError('matchPercent must be between 0 and 100');
 const urgency=days<=2?40:days<=7?25:days<=14?10:0;
 const score=Math.round(fit*0.6+urgency);
 return {score,priority:score>=75?'high':score>=45?'medium':'low',urgencyPoints:urgency,fitPoints:Math.round(fit*0.6)};
}
function rankApplications(items=[]) {return items.map((item,index)=>({item,index,result:scoreApplication(item)})).sort((a,b)=>b.result.score-a.result.score||a.index-b.index).map(({item,result})=>({item,...result}));}
module.exports={scoreApplication,rankApplications};