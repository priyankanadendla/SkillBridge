function validateDriveRegistration(student={},drive={}) {
 const errors=[];
 if(!student.id) errors.push('STUDENT_ID_REQUIRED');
 if(!drive.id) errors.push('DRIVE_ID_REQUIRED');
 const deadline=drive.registrationDeadline?Date.parse(drive.registrationDeadline):Infinity;
 const now=drive.now?Date.parse(drive.now):Date.now();
 if(Number.isFinite(deadline)&&Number.isFinite(now)&&now>deadline) errors.push('REGISTRATION_CLOSED');
 if(drive.capacity!=null&&Number(drive.registeredCount)>=Number(drive.capacity)) errors.push('DRIVE_FULL');
 return {valid:errors.length===0,errors};
}
module.exports={validateDriveRegistration};