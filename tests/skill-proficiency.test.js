const {test}=require('node:test');const a=require('node:assert/strict');const {normalizeProficiencies}=require('../src/services/skillProficiency');
test('normalizes skill names and levels',()=>a.equal(normalizeProficiencies([{skill:' Java ',level:'Advanced'}])[0].skill,'java'));
test('ignores unsupported levels',()=>a.equal(normalizeProficiencies([{skill:'SQL',level:'master'}]).length,0));
test('keeps the latest entry for duplicate skill',()=>a.equal(normalizeProficiencies([{skill:'Java',level:'beginner'},{skill:'Java',level:'expert'}])[0].level,'expert'));