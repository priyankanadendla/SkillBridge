const OUTCOMES={Selected:{successful:true,terminal:true},Rejected:{successful:false,terminal:true},Applied:{successful:null,terminal:false},'Under Review':{successful:null,terminal:false},Shortlisted:{successful:null,terminal:false}};
function getApplicationOutcome(status){return OUTCOMES[status]||null;}
function isTerminalApplicationStatus(status){return Boolean(OUTCOMES[status]?.terminal);}
function groupApplicationsByOutcome(rows=[]){return rows.reduce((acc,row)=>{const key=isTerminalApplicationStatus(row.status)?(OUTCOMES[row.status].successful?'successful':'unsuccessful'):'pending';(acc[key]??=[]).push(row);return acc;},{successful:[],unsuccessful:[],pending:[]});}
module.exports={OUTCOMES,getApplicationOutcome,isTerminalApplicationStatus,groupApplicationsByOutcome};