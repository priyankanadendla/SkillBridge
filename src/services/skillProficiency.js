const LEVELS=Object.freeze(['beginner','intermediate','advanced','expert']);
function normalizeProficiencies(entries=[]) {
 const result=new Map();
 for(const item of entries) {
  const skill=String(item?.skill||'').trim().toLowerCase(),level=String(item?.level||'').trim().toLowerCase();
  if(!skill||!LEVELS.includes(level)) continue;
  result.set(skill,level);
 }
 return [...result.entries()].map(([skill,level])=>({skill,level,rank:LEVELS.indexOf(level)+1}));
}
module.exports={LEVELS,normalizeProficiencies};