const PERMISSIONS={student:['opportunity:read','application:create','application:read:own','profile:update:own'],admin:['opportunity:read','opportunity:write','application:read:any','application:update:any','analytics:read','student:read']};
function hasPermission(role,permission){return Boolean(PERMISSIONS[String(role||'').toLowerCase()]?.includes(permission));}
function requirePermission(role,permission){return {allowed:hasPermission(role,permission),role:String(role||'').toLowerCase(),permission};}
module.exports={PERMISSIONS,hasPermission,requirePermission};