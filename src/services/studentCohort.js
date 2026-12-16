function assignCohort(student={}) {
 const year=Number(student.graduationYear),department=String(student.department||'').trim().toUpperCase();
 if(!Number.isInteger(year)||year<2000||year>2100) throw new RangeError('Valid graduation year is required');
 if(!department) throw new TypeError('Department is required');
 return {key:`${year}-${department}`,graduationYear:year,department};
}
function groupStudentsByCohort(students=[]) {
 return students.reduce((groups,student)=>{const cohort=assignCohort(student);(groups[cohort.key] ||= []).push(student);return groups;},{});
}
module.exports={assignCohort,groupStudentsByCohort};