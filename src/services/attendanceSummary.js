function summarizeAttendance(records=[]) {
 const valid=records.filter(x=>x&&x.date&&['present','absent','late','excused'].includes(String(x.status).toLowerCase()));
 const counts={present:0,absent:0,late:0,excused:0};
 for(const row of valid) counts[String(row.status).toLowerCase()]++;
 const attended=counts.present+counts.late;
 return {total:valid.length,counts,attendancePercent:valid.length?Math.round(attended/valid.length*100):0,absentRate:valid.length?Math.round(counts.absent/valid.length*100):0};
}
module.exports={summarizeAttendance};