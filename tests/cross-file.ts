import assert from "node:assert/strict";
import {verify,verifyProject} from "../lib/analysis/engine";
import {validFile} from "../lib/privacy";
import {POST} from "../app/api/audit/route";

const main="src/view/index.ts";
const source=[
 'import {display as render, type User} from "../api";',
 'const data:User={id:3};',
 'export const callback=render;',
 'export const value=callback(data);'
].join("\n");
const files={
 "src/model.ts":"export interface User {id:number}",
 "src/service.ts":'import type {User} from "./model.js";\nexport function display(u:User){return u.id}',
 "src/api/index.ts":'export {display} from "../service"; export type {User} from "../model";',
 [main]:source
};
const reports=verifyProject(files);
for(const r of Object.values(reports))assert.deepEqual(r.issues,[]);
assert.equal(reports["src/api/index.ts"].imports?.length,2);
const links=reports[main].modules!.join("\n");
for(const label of ["src/api/index.ts","Type · line 2 → src/model.ts:1",
 "Function reference · line 3 → src/service.ts:2","Call · line 4 → src/service.ts:2"])
 assert(links.includes(label),links);

const cases=[
 [source.replace("id:3","id:true"),"TS2322"],
 [source.replace("callback(data)","callback(1)"),"TS2345"],
 [source.replace("callback(data)","callback()"),"TS2554"],
 [source.replace("display as","absent as"),"TS2305"],
 [source.replace("../api","../missing"),"TS2307"],
 ['import * as api from "../api"; export const id=api.display({id:5})',""],
 ['export type Alias=import("../model").User',""],
 ['export const load=()=>import("../service")',""]
];
for(const [code,expected] of cases){
 const r=verify({...files,[main]:code},main,"typescript");
 if(expected)assert(r.issues.some(i=>i.rule===expected),JSON.stringify(r.issues));
 else {assert.deepEqual(r.issues,[]);assert.match(r.modules![0],/CONFIRMED VALID/)}
}
const changed=verify(files,"src/model.ts","typescript","export interface User {id:string}");
assert(changed.verification?.introduced.some(i=>i.includes(main)&&i.includes("TS2322")));
assert.equal(changed.verification?.status,"FAILED");
for(const path of ["../x.ts","src/../a.ts","node_modules/foo/index.ts","src/.env/a.ts","dir/secrets.js"])
 assert(!validFile(path));
async function batch(){
 const response=await POST(new Request("http://localhost/api/audit",{method:"POST",
   body:JSON.stringify({file:main,code:source,files,language:"typescript",mode:"static",batch:true})}));
 assert.equal(response.status,200);
 const data=await response.json();
 assert.deepEqual(data.reports[main].modules,reports[main].modules);
 console.log("Four-file project, 8 variants, downstream regression and batch API passed");
}
void batch();
