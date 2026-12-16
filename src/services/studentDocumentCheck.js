const REQUIRED=['resume','identity-proof','transcript'];
function checkStudentDocuments(documents=[]) {
 const present=new Set(documents.filter(x=>x&&x.type&&x.url).map(x=>String(x.type).toLowerCase()));
 const checks=REQUIRED.map(type=>({type,provided:present.has(type)}));
 return {checks,missing:checks.filter(x=>!x.provided).map(x=>x.type),complete:checks.every(x=>x.provided),completionPercent:Math.round(checks.filter(x=>x.provided).length/REQUIRED.length*100)};
}
module.exports={REQUIRED,checkStudentDocuments};