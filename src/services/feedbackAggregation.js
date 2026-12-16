function aggregateFeedback(entries=[]) {
 const valid=entries.filter(x=>x&&Number.isFinite(Number(x.rating))&&Number(x.rating)>=1&&Number(x.rating)<=5);
 const total=valid.reduce((sum,x)=>sum+Number(x.rating),0);
 const distribution={1:0,2:0,3:0,4:0,5:0};
 valid.forEach(x=>distribution[Number(x.rating)]++);
 return {count:valid.length,average:valid.length?Math.round(total/valid.length*100)/100:0,distribution};
}
module.exports={aggregateFeedback};