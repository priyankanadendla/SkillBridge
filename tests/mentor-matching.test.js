const {test}=require('node:test');const a=require('node:assert/strict');const {matchMentors}=require('../src/services/mentorMatching');
test('ranks mentors by overlapping skills',()=>a.equal(matchMentors({skills:['Java']},[{name:'A',skills:['SQL']},{name:'B',skills:['Java']}])[0].mentor.name,'B'));
test('returns matched skill names',()=>a.deepEqual(matchMentors({skills:['JS']},[{skills:['JS','SQL']}])[0].matchedSkills,['js']));
test('handles mentors with no skills',()=>a.equal(matchMentors({},[{skills:[]}])[0].matchPercent,0));