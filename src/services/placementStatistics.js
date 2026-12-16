function calculatePlacementStatistics(records=[]) {
 const total=records.length,selected=records.filter(x=>String(x.status).toLowerCase()==='selected').length;
 const rejected=records.filter(x=>String(x.status).toLowerCase()==='rejected').length;
 const pending=total-selected-rejected;
 const rate=total?Math.round(selected/total*10000)/100:0;
 return {total,selected,rejected,pending,selectionRate:rate,rejectionRate:total?Math.round(rejected/total*10000)/100:0};
}
module.exports={calculatePlacementStatistics};