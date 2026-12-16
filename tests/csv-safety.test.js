const {test}=require('node:test');const a=require('node:assert/strict');const {csvCell,toCsv}=require('../src/services/csvSafety');
test('escapes quotes and formula prefixes',()=>{a.equal(csvCell('=1+1'),"\"'=1+1\"");a.equal(csvCell('a"b'),'"a""b"');});
test('serializes stable selected columns',()=>a.equal(toCsv([{name:'Ada'}],[{key:'name',label:'Student'}]),'"Student"\r\n"Ada"'));