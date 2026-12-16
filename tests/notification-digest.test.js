const {test}=require('node:test'); const a=require('node:assert/strict'); const {createNotificationDigest}=require('../src/services/notificationDigest');
test('groups by UTC date',()=>a.equal(createNotificationDigest([{createdAt:'2026-04-01T10:00:00Z'},{createdAt:'2026-04-01T11:00:00Z'}])[0].count,2));
test('counts unread messages',()=>a.equal(createNotificationDigest([{createdAt:'2026-04-01',readAt:null},{createdAt:'2026-04-01',readAt:'2026-04-02'}])[0].unreadCount,1));
test('ignores invalid records',()=>a.deepEqual(createNotificationDigest([{createdAt:'invalid'}]),[]));