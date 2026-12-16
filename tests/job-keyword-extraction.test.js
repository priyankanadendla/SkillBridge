const {test}=require('node:test'); const a=require('node:assert/strict'); const {extractSkillKeywords}=require('../src/services/jobKeywordExtraction');
test('finds catalog skills without duplicates',()=>a.deepEqual(extractSkillKeywords('Build APIs with Node.js and SQL',['Node.js','SQL','Java']),['node.js','sql']));
test('does not match partial words',()=>a.deepEqual(extractSkillKeywords('JavaScript role',['Java']),[]));
test('handles empty descriptions',()=>a.deepEqual(extractSkillKeywords('', ['Java']),[]));