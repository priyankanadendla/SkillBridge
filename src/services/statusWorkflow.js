const TRANSITIONS={Applied:['Under Review','Rejected'], 'Under Review':['Shortlisted','Rejected'],Shortlisted:['Selected','Rejected'],Selected:[],Rejected:[]};
function canTransition(from,to){return Boolean(TRANSITIONS[from]&&TRANSITIONS[from].includes(to));}
function transitionResult(from,to){if(from===to)return {allowed:true,unchanged:true};return {allowed:canTransition(from,to),unchanged:false,error:canTransition(from,to)?null:`Cannot move application from ${from} to ${to}.`};}
module.exports={TRANSITIONS,canTransition,transitionResult};