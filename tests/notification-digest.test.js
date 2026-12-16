const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createNotificationDigest, summarizeNotifications } = require("../src/services/notificationDigest");
test("groups notifications by UTC date", () => assert.equal(createNotificationDigest([{ createdAt: "2026-04-01T10:00:00Z" }, { createdAt: "2026-04-01T11:00:00Z" }])[0].count, 2));
test("counts unread messages", () => assert.equal(createNotificationDigest([{ createdAt: "2026-04-01", readAt: null }, { createdAt: "2026-04-01", readAt: "2026-04-02" }])[0].unreadCount, 1));
test("ignores invalid records", () => assert.deepEqual(createNotificationDigest([{ createdAt: "invalid" }]), []));
test("limits digest days and sorts notifications newest first", () => {
  const result = createNotificationDigest([{ createdAt: "2026-04-01" }, { createdAt: "2026-04-02" }], { limit: 1 });
  assert.equal(result.length, 1);
  assert.equal(result[0].date, "2026-04-02");
});
test("summarizes notification types", () => assert.equal(summarizeNotifications([{ createdAt: "2026-04-01", type: "application" }]).byType.application, 1));
