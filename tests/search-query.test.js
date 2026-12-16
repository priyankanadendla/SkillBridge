const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseOpportunityFilters } = require("../src/services/searchQuery");
test("accepts supported filters", () => assert.equal(parseOpportunityFilters({type:"Job",sort:"deadline",direction:"asc"}).direction,"ASC"));
test("rejects unsafe sort input and bounds query length", () => { assert.equal(parseOpportunityFilters({sort:"id;DROP"}).sort,"created_at"); assert.equal(parseOpportunityFilters({q:"x".repeat(200)}).q.length,120); });
test("validates type and mode and calculates pagination offset", () => {
  const result=parseOpportunityFilters({type:"Other",mode:"Remote",page:3,limit:10});
  assert.equal(result.type,null);
  assert.equal(result.mode,"Remote");
  assert.equal(result.offset,20);
});
