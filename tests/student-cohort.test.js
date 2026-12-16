const {test}=require('node:test');const a=require('node:assert/strict');const {assignCohort,groupStudentsByCohort}=require('../src/services/studentCohort');
test('creates normalized cohort keys',()=>a.equal(assignCohort({graduationYear:'2027',department:'it'}).key,'2027-IT'));
test('groups students by cohort',()=>a.equal(groupStudentsByCohort([{graduationYear:2027,department:'IT'},{graduationYear:2027,department:'IT'}])['2027-IT'].length,2));
test('rejects missing department',()=>a.throws(()=>assignCohort({graduationYear:2027}),TypeError));