const { test } = require("node:test");
const assert = require("node:assert/strict");
const { overlaps, validateSlot, findSlotConflicts } = require("../src/services/interviewSlots");
test("detects overlaps and allows adjacent slots", () => {
  assert.equal(overlaps({start:"2027-01-01T10:00Z",end:"2027-01-01T11:00Z"},{start:"2027-01-01T10:30Z",end:"2027-01-01T11:30Z"}),true);
  assert.equal(overlaps({start:"2027-01-01T10:00Z",end:"2027-01-01T11:00Z"},{start:"2027-01-01T11:00Z",end:"2027-01-01T12:00Z"}),false);
});
test("rejects past slots", () => assert.equal(validateSlot({start:"2020-01-01",end:"2020-01-02"}).reason,"PAST_START"));
test("enforces supported interview durations", () => assert.equal(validateSlot({start:"2030-01-01T10:00Z",end:"2030-01-01T10:05Z"},{now:"2029-01-01"}).reason,"INVALID_DURATION"));
test("finds conflicts against existing slots", () => assert.equal(findSlotConflicts({start:"2030-01-01T10:00Z",end:"2030-01-01T11:00Z"},[{start:"2030-01-01T10:30Z",end:"2030-01-01T11:30Z"}]).length,1));
