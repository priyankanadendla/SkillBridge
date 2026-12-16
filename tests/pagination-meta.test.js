const { test } = require("node:test");
const assert = require("node:assert/strict");
const { paginationMeta } = require("../src/services/paginationMeta");
test("calculates navigation metadata", () => assert.deepEqual(paginationMeta({page:2,limit:10,total:25}),{page:2,limit:10,total:25,totalPages:3,hasPreviousPage:true,hasNextPage:true,startIndex:11,endIndex:20}));
test("clamps invalid pagination values", () => { const result=paginationMeta({page:0,limit:500,total:-1}); assert.equal(result.page,1); assert.equal(result.limit,100); assert.equal(result.total,0); });
test("clamps a page beyond the final page", () => assert.equal(paginationMeta({page:10,limit:10,total:25}).page,3));
