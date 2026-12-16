const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalizeNotificationPreferences, enabledChannels, updateNotificationPreferences } = require("../src/services/notificationPreferences");
test("defaults to in-app only", () => assert.deepEqual(normalizeNotificationPreferences(),{inApp:true,email:false}));
test("returns explicitly enabled channels", () => assert.deepEqual(enabledChannels({inApp:false,email:true}),["email"]));
test("updates one channel without losing other preferences", () => assert.deepEqual(updateNotificationPreferences({email:true},{inApp:false}),{inApp:false,email:true}));
test("rejects non-boolean preference updates", () => assert.throws(()=>updateNotificationPreferences({}, {email:"yes"}),/must be boolean/));
