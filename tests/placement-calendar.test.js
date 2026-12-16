const {test}=require('node:test');const a=require('node:assert/strict');const {buildPlacementCalendar,eventsForDate}=require('../src/services/placementCalendar');
test('sorts events by start time',()=>a.deepEqual(buildPlacementCalendar([{title:'B',startAt:'2026-02-01'},{title:'A',startAt:'2026-01-01'}]).map(x=>x.title),['A','B']));
test('filters events by UTC date',()=>a.equal(eventsForDate([{title:'A',startAt:'2026-01-01T12:00:00Z'}],'2026-01-01').length,1));
test('ignores invalid calendar entries',()=>a.equal(buildPlacementCalendar([{title:'bad',startAt:'invalid'}]).length,0));