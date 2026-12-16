const {test}=require('node:test');const a=require('node:assert/strict');const {validateDriveRegistration}=require('../src/services/driveRegistration');
test('accepts valid registration',()=>a.equal(validateDriveRegistration({id:1},{id:2,now:'2026-01-01'}).valid,true));
test('rejects full drive',()=>a.equal(validateDriveRegistration({id:1},{id:2,capacity:2,registeredCount:2}).errors[0],'DRIVE_FULL'));
test('rejects past deadline',()=>a.equal(validateDriveRegistration({id:1},{id:2,registrationDeadline:'2025-01-01',now:'2026-01-01'}).valid,false));