const csv = value => String(value || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
function evaluateEligibility(student, opportunity) {
  const reasons=[];
  const required=csv(opportunity.skills);
  const skills=new Set(csv(student.skills));
  const missing=required.filter(skill=>!skills.has(skill));
  if (missing.length) reasons.push({code:'MISSING_SKILLS',details:missing});
  const year=Number(student.graduation_year);
  if (opportunity.min_graduation_year && year < Number(opportunity.min_graduation_year)) reasons.push({code:'GRADUATION_YEAR_TOO_EARLY'});
  if (opportunity.max_graduation_year && year > Number(opportunity.max_graduation_year)) reasons.push({code:'GRADUATION_YEAR_TOO_LATE'});
  if (opportunity.department && student.department && opportunity.department.toLowerCase() !== student.department.toLowerCase()) reasons.push({code:'DEPARTMENT_MISMATCH'});
  return {eligible:reasons.length===0, reasons, matchedSkills:required.filter(x=>skills.has(x))};
}
module.exports={evaluateEligibility};