const { test } = require("node:test");
const assert = require("node:assert/strict");
const { addRound, updateRound, summarizeRounds } = require("../../src/services/placement-wave3/interviewRounds");
test("adds and sorts valid interview rounds", () => {
  const rows = addRound([], { id: "2", type: "technical", date: "2030-02-01" });
  const sorted = addRound(rows, { id: "1", type: "screening", date: "2030-01-01" });
  assert.equal(sorted[0].id, "1");
});
test("blocks duplicate identifiers and unsupported round types", () => {
  const rows = [{ id: "1", type: "technical", date: "2030-01-01T00:00:00.000Z", status: "scheduled" }];
  assert.throws(() => addRound(rows, { id: "1", type: "hr", date: "2030-02-01" }), /duplicate/);
  assert.throws(() => addRound([], { id: "2", type: "group", date: "2030-01-01" }), /unsupported/);
});
test("validates dates and status values", () => {
  assert.throws(() => addRound([], { id: "3", type: "hr", date: "not-a-date" }), /valid interview date/);
  assert.throws(() => addRound([], { id: "4", type: "hr", date: "2030-01-01", status: "waiting" }), /unsupported interview status/);
});
test("updates a round and summarizes status counts", () => {
  const rows = addRound([], { id: "1", type: "technical", date: "2030-01-01" });
  const updated = updateRound(rows, "1", { status: "completed" });
  assert.equal(summarizeRounds(updated).completed, 1);
  assert.throws(() => updateRound(rows, "missing", { status: "completed" }), /not found/);
});
