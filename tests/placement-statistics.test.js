const {test}=require('node:test');const a=require('node:assert/strict');const {calculatePlacementStatistics}=require('../src/services/placementStatistics');
test('calculates selection and rejection rates',()=>{const r=calculatePlacementStatistics([{status:'selected'},{status:'rejected'},{status:'pending'}]);a.equal(r.selectionRate,33.33);a.equal(r.pending,1);});
test('handles an empty cohort',()=>a.equal(calculatePlacementStatistics([]).selectionRate,0));
test('counts statuses without case sensitivity',()=>a.equal(calculatePlacementStatistics([{status:'SELECTED'}]).selected,1));