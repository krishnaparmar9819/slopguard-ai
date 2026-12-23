import assert from "node:assert/strict";
import {verify,verifyProject} from "../lib/analysis/engine";
import {POST} from "../app/api/audit/route";
import {redact} from "../lib/privacy";
import cases from "./master-cases.json";
import type {SupportedLanguage} from "../types/audit";
function scan(s:string,language:SupportedLanguage="typescript",rest:Record<string,string>={}){
 const f="entry."+({typescript:"ts",javascript:"js",react:"tsx",python:"py"})[language];
 return verify({...rest,[f]:s},f,language);
}
for(const id of [3,7,22,26,35,36,37,38,39,40,15,31,44,45,56]){
 const [lang,s,,files]=cases[id-1] as [SupportedLanguage,string,string,Record<string,string>?];
 const r=scan(s,lang,files);
 const wanted=new Map([[15,"TS2322"],[31,"object-member"],[44,"conditional-hook"],[45,"effect-cleanup"],[56,"python-api"]]).get(id);
 if(wanted)assert(r.issues.some(i=>i.rule===wanted),String(id));
 else assert.deepEqual(r.issues,[],String(id));
 if(id===15)assert.equal(r.issues[0].category,"Incorrect arguments");
}
for(const source of [
 "import {createRoot} from 'react-dom/client';export const start=createRoot",
 "import fs from 'node:fs';export const ok=fs.existsSync(process.env.APP ?? '.')",
 "export const b=Buffer.from('sample')",
 "export const passwordFieldId='name'",
 "export const x='select a theme from settings'",
 "export function f(token:string){return token.length}",
 "export const h=()=>Math.abs(-2)"
])assert.deepEqual(scan(source).issues.map(i=>i.rule),[],source);
assert(scan("// "+"x".repeat(120)).issues.some(i=>i.rule==="long-line"));
assert.equal(scan("export const s='"+ "x".repeat(120)+"'").issues.length,0);
assert(scan("export const n=Math.roound(3)").refactoredCode.includes("Math.round"));
assert.equal(scan("export const n=Math.unknown(3)").verification?.status,"FAILED");
assert(!scan("export const x=({title:'value'}).title","javascript").issues.length);
const py=(s:string)=>scan(s,"python").issues.map(i=>i.rule);
assert(py("async def run(): pass\nrun()").includes("unawaited-coroutine"));
assert(!py("async def run(): pass\nasync def go(): await run()").length);
assert(py("def read(value): return Value").includes("undefined-name"));
assert(!py("def read(value): return value").length);
assert(!py("import json\ndef render(json): return json.stringify({})").length);
assert(!py("items=[]\nitems.append(1)").length);
assert(py("items=[]\nitems.push(1)").includes("python-api"));
assert(!scan("import {useState} from 'react'; export function Panel(){const [v]=useState(1);if(v)return null;return <b/>}","react").issues.length);
assert(!scan("import {useEffect} from 'react'; export function App(){useEffect(()=>{const t=setInterval(()=>{},500);return ()=>clearInterval(t)},[]);return null}","react").issues.length);
for(const s of ["const token=req.headers.authorization","function f(token: string){return token.length;}","const credentialType='basic'"])assert.equal(redact(s),s);
assert.notEqual(redact("const credential='synthetic'"),"const credential='synthetic'");
const files={"a.ts":"export const a=2","b.ts":"import {a} from './a';export const x:string=a"};
const reports=verifyProject(files);
for(const n of Object.keys(files))assert.deepEqual(reports[n].issues,verify(files,n,"typescript").issues);
assert.throws(()=>verifyProject(files,AbortSignal.abort()));
async function check(){
 const send=(body:object)=>POST(new Request("http://localhost/api/audit",{method:"POST",body:JSON.stringify(body)}));
 const res=await send({file:"a.ts",code:files["a.ts"],files,batch:true});
 assert.equal(res.status,200);assert.equal((await res.json()).reports["b.ts"].issues[0].rule,"TS2322");
 assert.equal((await send({code:"(".repeat(200)})).status,413);
 assert.equal((await send({code:"export const n=1",batch:true,mode:"ai"})).status,400);
 console.log("Ultimate regressions, project parity and bounded requests passed");
}
void check();
