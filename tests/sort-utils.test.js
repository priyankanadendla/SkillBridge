const { test } = require("node:test");
const assert = require("node:assert/strict");
const { sortRecords } = require("../src/services/sortUtils");
test("sorts numbers and keeps stable order for ties", () => assert.deepEqual(sortRecords([{n:2,id:"a"},{n:1,id:"b"},{n:1,id:"c"}],{field:"n",direction:"asc"}).map(x=>x.id),["b","c","a"]));
test("handles missing values deterministically", () => assert.equal(sortRecords([{n:null},{n:1}],{field:"n",direction:"asc"})[0].n,1));
test("supports custom selectors", () => assert.equal(sortRecords([{v:"B"},{v:"A"}],{selector:item=>item.v,direction:"asc"})[0].v,"A"));
test("does not mutate the original collection", () => {
  const rows=[{n:2},{n:1}];
  sortRecords(rows,{field:"n",direction:"asc"});
  assert.equal(rows[0].n,2);
});
