const TOPICS=['company-research','role-fundamentals','project-explanation','behavioral-examples','questions-for-interviewer'];
function buildPreparationPlan(role='',completed=[]) {
 const done=new Set(completed);const tasks=TOPICS.map((topic,index)=>({topic,order:index+1,complete:done.has(topic)}));
 return {role:String(role).trim(),tasks,completed:tasks.filter(x=>x.complete).length,remaining:tasks.filter(x=>!x.complete).map(x=>x.topic),completionPercent:Math.round(tasks.filter(x=>x.complete).length/TOPICS.length*100)};
}
module.exports={TOPICS,buildPreparationPlan};