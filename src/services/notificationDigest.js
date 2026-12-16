function createNotificationDigest(notifications=[]) {
 const groups=new Map();
 for(const item of notifications) {
  if(!item||!item.createdAt||Number.isNaN(Date.parse(item.createdAt))) continue;
  const day=new Date(item.createdAt).toISOString().slice(0,10);
  if(!groups.has(day)) groups.set(day,[]);
  groups.get(day).push(item);
 }
 return [...groups.entries()].sort(([a],[b])=>b.localeCompare(a)).map(([date,items])=>({
  date,count:items.length,unreadCount:items.filter(x=>!x.readAt).length,
  items:items.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))
 }));
}
module.exports={createNotificationDigest};