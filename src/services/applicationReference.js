const crypto=require('node:crypto');
function createApplicationReference({date=new Date(),randomBytes=crypto.randomBytes}={}){const day=date.toISOString().slice(0,10).replace(/-/g,'');const suffix=randomBytes(5).toString('hex').toUpperCase();return `SB-${day}-${suffix}`;}
function isApplicationReference(value){return /^SB-\d{8}-[A-F0-9]{10}$/.test(String(value||''));}
module.exports={createApplicationReference,isApplicationReference};