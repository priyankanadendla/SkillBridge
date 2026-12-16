const {test}=require('node:test');const a=require('node:assert/strict');const {calculateCapacity}=require('../src/services/placementCapacity');
test('calculates remaining seats and ratio',()=>{const r=calculateCapacity({seats:10,applications:50,shortlisted:12,offers:4});a.equal(r.seatsRemaining,6);a.equal(r.applicationsPerSeat,5);});
test('supports zero seat drives',()=>a.equal(calculateCapacity({seats:0,applications:3}).applicationsPerSeat,null));
test('rejects impossible pipeline totals',()=>a.throws(()=>calculateCapacity({seats:2,applications:1,shortlisted:2}),RangeError));