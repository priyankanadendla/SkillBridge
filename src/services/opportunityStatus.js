const STATES=['Draft','Published','Paused','Closed'];const NEXT={Draft:['Published'],Published:['Paused','Closed'],Paused:['Published','Closed'],Closed:[]};
function canChangeOpportunityStatus(from,to){return Boolean(NEXT[from]?.includes(to));}
function normalizeOpportunityStatus(value){const match=STATES.find(x=>x.toLowerCase()===String(value||'').trim().toLowerCase());return match||null;}
module.exports={STATES,NEXT,canChangeOpportunityStatus,normalizeOpportunityStatus};