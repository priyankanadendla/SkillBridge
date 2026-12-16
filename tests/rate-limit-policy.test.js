const {test}=require('node:test');const a=require('node:assert/strict');const {createRateLimitPolicy}=require('../src/services/rateLimitPolicy');
test('creates immutable safe defaults',()=>{const p=createRateLimitPolicy();a.equal(p.max,10);a.equal(p.standardHeaders,true);a.equal(Object.isFrozen(p),true);});
test('rejects unsafe limits',()=>a.throws(()=>createRateLimitPolicy({max:0}),RangeError));