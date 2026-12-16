const ALIASES={js:'javascript',node:'node.js',nodejs:'node.js',postgres:'postgresql',py:'python'};
function normalizeSkill(value){const key=String(value||'').trim().toLowerCase().replace(/\s+/g,' ');return ALIASES[key]||key;}
function parseSkills(value){return [...new Set(String(value||'').split(/[,;\n]/).map(normalizeSkill).filter(Boolean))].sort();}
function compareSkills(required,provided){const have=new Set(parseSkills(provided));const need=parseSkills(required);const matched=need.filter(x=>have.has(x));return {matched,missing:need.filter(x=>!have.has(x)),score:need.length?Math.round(matched.length/need.length*100):0};}
module.exports={normalizeSkill,parseSkills,compareSkills};