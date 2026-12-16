function escapeRegExp(value){return value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function extractSkillKeywords(description='',catalog=[]) {
 const source=String(description).toLowerCase();
 return [...new Set(catalog.filter(x=>typeof x==='string'&&x.trim()).filter(skill=>{
  const term=escapeRegExp(skill.trim().toLowerCase());
  return new RegExp('(^|[^a-z0-9+#.])'+term+'([^a-z0-9+#.]|$)','i').test(source);
 }).map(x=>x.trim().toLowerCase()))];
}
module.exports={extractSkillKeywords};