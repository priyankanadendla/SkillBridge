const { test } = require("node:test");
const assert = require("node:assert/strict");
const { formatStatusNotification, formatReminderNotification } = require("../src/services/notificationFormat");
test("formats a status notification with its opportunity", () => { const result=formatStatusNotification({status:"Selected",opportunityTitle:"Java Developer"}); assert.match(result.message,/Java Developer/); assert.equal(result.category,"application"); });
test("returns null for unsupported statuses", () => assert.equal(formatStatusNotification({status:"Unknown"}),null));
test("limits untrusted opportunity titles", () => assert.ok(formatStatusNotification({status:"Selected",opportunityTitle:"x".repeat(500)}).message.length<220));
test("formats reminders and rejects invalid dates", () => { assert.equal(formatReminderNotification({title:"Interview",dueAt:"2027-01-01"}).category,"reminder"); assert.equal(formatReminderNotification({title:"Interview",dueAt:"bad"}),null); });
