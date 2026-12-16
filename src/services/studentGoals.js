function evaluateGoals(goals=[]) {
 const items=goals.map((goal,index)=>{
  const target=Number(goal.target),current=Number(goal.current);
  if(!Number.isFinite(target)||target<=0||!Number.isFinite(current)||current<0) throw new RangeError('Goal target and progress must be valid non-negative numbers');
  const progress=Math.min(100,Math.round(current/target*100));
  return {id:goal.id??index,title:String(goal.title||'').trim(),target,current,progress,complete:current>=target};
 });
 return {goals:items,total:items.length,completed:items.filter(x=>x.complete).length,overallProgress:items.length?Math.round(items.reduce((s,x)=>s+x.progress,0)/items.length):0};
}
module.exports={evaluateGoals};