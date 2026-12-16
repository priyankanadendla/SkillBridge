const {test}=require('node:test');const a=require('node:assert/strict');const {checkStudentDocuments}=require('../src/services/studentDocumentCheck');
test('finds missing required documents',()=>a.deepEqual(checkStudentDocuments([{type:'resume',url:'/cv'}]).missing,['identity-proof','transcript']));
test('marks complete document set',()=>a.equal(checkStudentDocuments(['resume','identity-proof','transcript'].map(type=>({type,url:'/file'}))).complete,true));
test('does not count entries without a URL',()=>a.equal(checkStudentDocuments([{type:'resume'}]).completionPercent,0));