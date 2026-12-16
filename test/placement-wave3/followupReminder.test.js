const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildReminder, isReminderDue, markReminder } = require("../../src/services/placement-wave3/followupReminder");
test("normalizes a reminder and supports multiple channels", () => {
  const item = buildReminder({ applicationId: " A1 ", dueAt: "2030-01-01", channel: "email" });
  assert.equal(item.applicationId, "A1");
  assert.equal(item.channel, "email");
  assert.equal(item.status, "pending");
});
test("rejects missing identifiers, invalid dates and invalid channels", () => {
  assert.throws(() => buildReminder({ dueAt: "2030-01-01" }), /applicationId/);
  assert.throws(() => buildReminder({ applicationId: "A1", dueAt: "bad" }), /valid dueAt/);
  assert.throws(() => buildReminder({ applicationId: "A1", dueAt: "2030-01-01", channel: "sms" }), /invalid channel/);
});
test("determines due reminders without changing their state", () => {
  const item = buildReminder({ applicationId: "A1", dueAt: "2030-01-01" });
  assert.equal(isReminderDue(item, "2030-01-02"), true);
  assert.equal(item.status, "pending");
});
test("allows only supported transitions from pending", () => {
  const item = buildReminder({ applicationId: "A1", dueAt: "2030-01-01" });
  assert.equal(markReminder(item, "sent").status, "sent");
  assert.throws(() => markReminder({ ...item, status: "sent" }, "dismissed"), /pending/);
});
