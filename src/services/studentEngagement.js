function calculateEngagement({logins=0,applications=0,profileViews=0,daysSinceLastActive=Infinity}={}) {
 const safe=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
 const activity=safe(logins)*2+safe(applications)*5+safe(profileViews);
 const recency=daysSinceLastActive<=7?20:daysSinceLastActive<=30?10:0;
 const score=Math.min(100,Math.round(activity+recency));
 return {score,level:score>=70?'high':score>=30?'medium':'low',needsOutreach:score<30||daysSinceLastActive>30};
}
module.exports={calculateEngagement};