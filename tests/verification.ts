import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import {POST} from "../app/api/audit/route";
import {SAMPLE_PRESETS} from "../lib/samples";
const check=(code:string,candidate?:string)=>verify({"x.ts":code},"x.ts","typescript",candidate);
for(const code of ["console.log(save())","eval(command)","var x=x||2","for(var i=0;i<2;i++) setTimeout(()=>alert(i))","export const p=fetch('/a')"]){
 assert.equal(check(code).refactoredCode,code);
}
assert.equal(check("export let y=1","// @ts-ignore\nexport let y:string=1").verification?.status,"FAILED");
assert(check("import './missing'").issues.some(i=>i.rule==="TS2307"));
const result=verify({"a.ts":"export function id(x:number){return x}","b.ts":"import {id} from './a'; id(2)"},"a.ts","typescript","export function id(x:string){return x}");
assert.equal(result.verification?.status,"FAILED");
assert(result.verification?.introduced.some(m=>m.includes("b.ts TS2345")));
async function mock(){
 const original=globalThis.fetch;
 try{
  const call=()=>POST(new Request("http://localhost/api/audit",{method:"POST",body:JSON.stringify({mode:"ai",apiKey:"mock-only",code:"export const ok=1"})}));
  globalThis.fetch=async()=>Response.json({choices:[{message:{content:JSON.stringify({...SAMPLE_PRESETS[0].demoResult,refactoredCode:"export const ok = ;"})}}]});
  const response=await call();
  assert.equal(response.status,200);
  assert.equal((await response.json()).verification.status,"FAILED");
  globalThis.fetch=async()=>Response.json({error:{message:"private sentinel"}},{status:429});
  const limited=await call();
  assert.equal(limited.status,429);
  assert(!(await limited.text()).includes("sentinel"));
  console.log("Consumer checks, conservative transforms and mocked AI checks passed");
 }finally{globalThis.fetch=original}
}
void mock();
