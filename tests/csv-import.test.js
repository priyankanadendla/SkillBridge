const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateCsvRows, mapCsvRows } = require("../src/services/csvImport");
test("checks required headers", () => assert.equal(validateCsvRows([["name","email"],["A","a@b.c"]],["name","email"]).valid,true));
test("reports missing headers and malformed rows", () => {
  const result=validateCsvRows([["name","email"],["A"]],["name","department"]);
  assert.equal(result.valid,false);
  assert.deepEqual(result.malformedRows,[2]);
});
test("normalizes BOM and header case and catches duplicate columns", () => {
  const result=validateCsvRows([["\uFEFFName","name"],["A","B"]],["name"]);
  assert.equal(result.valid,false);
  assert.equal(result.duplicateHeaders.length,1);
});
test("maps validated rows and skips empty records", () => {
  assert.deepEqual(mapCsvRows([["name","email"],["Sam","s@example.com"],["",""]],["name"]),[{name:"Sam",email:"s@example.com"}]);
});
test("enforces import row limits", () => assert.equal(validateCsvRows([["name"],["A"],["B"]],["name"],{maxRows:1}).valid,false));
