const { test } = require("node:test");
const assert = require("node:assert/strict");
const { filterStudentDirectory } = require("../src/services/profileSearch");
test("filters student profiles and excludes admin records", () => { const result=filterStudentDirectory([{id:1,name:"Asha",role:"student",department:"IT",skills:"Java, SQL"},{id:2,name:"Admin",role:"admin"}],{skill:"java"}); assert.equal(result.length,1); assert.equal(result[0].name,"Asha"); });
test("does not expose private account fields", () => { const [result]=filterStudentDirectory([{id:1,name:"A",email:"secret",password_hash:"x"}]); assert.equal("email" in result,false); });
test("searches normalized array skills", () => assert.equal(filterStudentDirectory([{id:1,name:"Sam",skills:["Java","SQL"]}],{skill:"sql"}).length,1));
test("supports pagination limits", () => assert.equal(filterStudentDirectory([{id:1,name:"A"},{id:2,name:"B"}],{limit:1}).length,1));
