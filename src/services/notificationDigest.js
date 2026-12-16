function validNotification(item) {
  return item && item.createdAt && Number.isFinite(Date.parse(item.createdAt));
}
function createNotificationDigest(notifications = [], options = {}) {
  if (!Array.isArray(notifications)) throw new TypeError("notifications must be an array");
  const groups = new Map();
  for (const item of notifications) {
    if (!validNotification(item)) continue;
    const date = new Date(item.createdAt).toISOString().slice(0, 10);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(item);
  }
  const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : Infinity;
  return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a)).slice(0, limit).map(([date, items]) => ({
    date,
    count: items.length,
    unreadCount: items.filter(item => !item.readAt).length,
    items: [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  }));
}
function summarizeNotifications(notifications = []) {
  const rows = notifications.filter(validNotification);
  return {
    total: rows.length,
    unread: rows.filter(item => !item.readAt).length,
    read: rows.filter(item => Boolean(item.readAt)).length,
    byType: rows.reduce((counts, item) => {
      const type = String(item.type || "general");
      counts[type] = (counts[type] || 0) + 1;
      return counts;
    }, {})
  };
}
module.exports = { createNotificationDigest, summarizeNotifications, validNotification };
