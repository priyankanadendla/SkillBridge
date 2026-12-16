function matchMentors(student={},mentors=[]) {
 const skills=new Set((student.skills||[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean));
 return mentors.map((mentor,index)=>{
  const mentorSkills=[...new Set((mentor.skills||[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean))];
  const overlap=mentorSkills.filter(x=>skills.has(x));
  return {mentor,matchedSkills:overlap,matchPercent:mentorSkills.length?Math.round(overlap.length/mentorSkills.length*100):0,index};
 }).sort((a,b)=>b.matchPercent-a.matchPercent||a.index-b.index).map(({mentor,matchedSkills,matchPercent})=>({mentor,matchedSkills,matchPercent}));
}
module.exports={matchMentors};