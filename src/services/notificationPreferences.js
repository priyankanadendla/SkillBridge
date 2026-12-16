const CHANNELS=['inApp','email'];
function normalizeNotificationPreferences(input={}){return {inApp:input.inApp!==false,email:input.email===true};}
function enabledChannels(preferences={}){const p=normalizeNotificationPreferences(preferences);return CHANNELS.filter(channel=>p[channel]);}
module.exports={CHANNELS,normalizeNotificationPreferences,enabledChannels};