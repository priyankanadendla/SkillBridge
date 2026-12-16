const {test}=require('node:test');const a=require('node:assert/strict');const {addResumeVersion,latestResumeVersion}=require('../src/services/resumeVersioning');
test('increments resume version',()=>a.equal(addResumeVersion([{version:2}],{fileName:'cv.pdf',createdAt:'2026-01-01'}).at(-1).version,3));
test('finds latest version',()=>a.equal(latestResumeVersion([{version:1},{version:4}]).version,4));
test('rejects missing metadata',()=>a.throws(()=>addResumeVersion([],{fileName:'cv.pdf'}),TypeError));