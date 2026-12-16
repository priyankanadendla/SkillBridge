const {test}=require('node:test');const a=require('node:assert/strict');const {normalizePhone}=require('../src/services/phoneNormalizer');
test('normalizes punctuation in international numbers',()=>a.deepEqual(normalizePhone('+91 98765-43210'),{valid:true,phone:'+919876543210'}));
test('rejects short and invalid numbers',()=>a.equal(normalizePhone('12345').valid,false));