const {test}=require('node:test');const a=require('node:assert/strict');const {csvCell,toCsv}=require('../src/services/csvSafety');
test('escapes quotes and formula prefixes',()=>{a.equal(csvCell('=1+1'),"\"'=1+1\"");a.equal(csvCell('a"b'),'"a""b"');});
test('serializes stable selected columns',()=>a.equal(toCsv([{name:'Ada'}],[{key:'name',label:'Student'}]),'"Student"\r\n"Ada"'));
test('exports placement summaries with safe values and deterministic headers',()=>{
  const rows=[{company:'Northstar',opportunity:'Backend Intern',applications:3,selected:1,rejected:0}];
  const columns=[
    {key:'company',label:'Company'},
    {key:'opportunity',label:'Opportunity'},
    {key:'applications',label:'Applications'},
    {key:'selected',label:'Selected'},
    {key:'rejected',label:'Rejected'}
  ];
  a.equal(toCsv(rows,columns),'"Company","Opportunity","Applications","Selected","Rejected"\r\n"Northstar","Backend Intern","3","1","0"');
});
test('neutralizes spreadsheet formulas in company and role names',()=>{
  const csv=toCsv([{company:'=HYPERLINK("https://example.com")',opportunity:'@SUM(A1:A2)'}],[
    {key:'company',label:'Company'},{key:'opportunity',label:'Opportunity'}
  ]);
  a.ok(csv.includes("'=HYPERLINK"));
  a.ok(csv.includes("\"'@SUM"));
});
