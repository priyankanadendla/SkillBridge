function buildPlacementCalendar(events=[]) {
 const valid=events.filter(x=>x&&x.title&&Number.isFinite(Date.parse(x.startAt)));
 return valid.map((event,index)=>({...event,_index:index,timestamp:Date.parse(event.startAt)}))
  .sort((a,b)=>a.timestamp-b.timestamp||a._index-b._index)
  .map(({_index,timestamp,...event})=>({...event,timestamp}));
}
function eventsForDate(events,date) {const key=String(date).slice(0,10);return buildPlacementCalendar(events).filter(x=>new Date(x.timestamp).toISOString().slice(0,10)===key);}
module.exports={buildPlacementCalendar,eventsForDate};