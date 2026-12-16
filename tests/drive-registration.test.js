const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateDriveRegistration, registrationCapacity } = require("../src/services/driveRegistration");
test("accepts valid registration", () => assert.equal(validateDriveRegistration({id:1},{id:2,now:"2026-01-01"}).valid,true));
test("rejects full drives and closed registration", () => {
  assert.equal(validateDriveRegistration({id:1},{id:2,capacity:2,registeredCount:2}).errors[0],"DRIVE_FULL");
  assert.equal(validateDriveRegistration({id:1},{id:2,registrationDeadline:"2025-01-01",now:"2026-01-01"}).valid,false);
});
test("checks allowed departments and invalid capacity", () => {
  assert.ok(validateDriveRegistration({id:1,department:"ECE"},{id:2,allowedDepartments:["IT"]}).errors.includes("DEPARTMENT_NOT_ALLOWED"));
  assert.ok(validateDriveRegistration({id:1},{id:2,capacity:-1}).errors.includes("INVALID_CAPACITY"));
});
test("calculates remaining capacity", () => assert.equal(registrationCapacity({capacity:10,registeredCount:7}).remaining,3));
