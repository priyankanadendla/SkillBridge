function csvCell(value){let text=String(value??'');if(/^[\s]*[=+\-@]/.test(text))text=`'${text}`;return `"${text.replace(/"/g,'""')}"`;}
function toCsv(rows,columns){const header=columns.map(c=>csvCell(c.label)).join(',');return [header,...rows.map(row=>columns.map(c=>csvCell(typeof c.value==='function'?c.value(row):row[c.key])).join(','))].join('\r\n');}
module.exports={csvCell,toCsv};