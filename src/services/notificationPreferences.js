const CHANNELS = Object.freeze(["inApp", "email"]);
function normalizeNotificationPreferences(input = {}) {
  return { inApp: input.inApp !== false, email: input.email === true };
}
function enabledChannels(preferences = {}) {
  const normalized = normalizeNotificationPreferences(preferences);
  return CHANNELS.filter(channel => normalized[channel]);
}
function updateNotificationPreferences(current = {}, changes = {}) {
  const next = { ...normalizeNotificationPreferences(current) };
  for (const channel of CHANNELS) {
    if (Object.hasOwn(changes, channel)) {
      if (typeof changes[channel] !== "boolean") throw new TypeError(channel + " preference must be boolean");
      next[channel] = changes[channel];
    }
  }
  return next;
}
module.exports = { CHANNELS, normalizeNotificationPreferences, enabledChannels, updateNotificationPreferences };
