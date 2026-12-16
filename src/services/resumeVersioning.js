function addResumeVersion(history=[],entry={}) {
 if(!entry.fileName||!entry.createdAt||!Number.isFinite(Date.parse(entry.createdAt))) throw new TypeError('A file name and valid creation date are required');
 const version=(history.reduce((max,x)=>Math.max(max,Number(x.version)||0),0))+1;
 return [...history,{...entry,version,fileName:String(entry.fileName).trim(),createdAt:new Date(entry.createdAt).toISOString()}];
}
function latestResumeVersion(history=[]) {return [...history].sort((a,b)=>(Number(b.version)||0)-(Number(a.version)||0))[0]||null;}
module.exports={addResumeVersion,latestResumeVersion};