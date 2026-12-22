import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import {semantic} from "../lib/analysis/category";
import {POST} from "../app/api/audit/route";
import {SAMPLE_PRESETS} from "../lib/samples";
const ts=(source:string)=>verify({"a.ts":source},"a.ts","typescript");
const react=(source:string)=>verify({"a.tsx":source},"a.tsx","react");
const python=(source:string)=>verify({"a.py":source},"a.py","python");
const state="const [x,setX]=React.useState(1);";
const update=(s:string)=>react(s).issues.some(i=>i.rule==="render-update");
assert(update("function Widget(){"+state+"setX(2);return null}"));
assert(update("const Widget=()=>{"+state+"setX(3);return null}"));
assert(!update("function Widget(){"+state+"return <button onClick={()=>setX(2)}/> }"));
assert(!update("function Widget(){"+state+"useEffect(()=>setX(3),[]);return null}"));
assert(ts("function first(){return 5+3} function second(){return 5 + 3}").issues.some(i=>i.rule==="duplicate-body"));
assert(!ts("function first(){return 'x y'} function second(){return 'xy'}").issues.some(i=>i.rule==="duplicate-body"));
assert.equal(semantic("TS2551"),semantic("TS2339"));
assert.equal(python("x: int = 'abc'").verification?.types,"UNSUPPORTED");
assert(python("x: int = 'abc'").issues.some(i=>i.rule==="assignment-type"));
assert(python("def read(n: int): return n\nread('abc')").issues.some(i=>i.rule==="argument-type"));
assert(python("def size(n: int) -> int: return 'bad'").issues.some(i=>i.rule==="return-type"));
assert(python("def inc(n: int): return n+1").suggestions?.includes("pytest"));
assert(ts("export function inc(n:number){return n+1}").suggestions?.includes("expect"));
const files={"a.ts":"import {val} from './BASE'; export const current=val","base.ts":"export const val=9"};
assert.equal(verify(files,"a.ts","typescript").verification?.status,"PARTIALLY VERIFIED");
assert(ts("const n:string=8; export const x=n+2").refactoredCode.includes("n:number"));
const retry=ts("const a:any=2; export function get(x:any){return x.length+a}");
assert.equal(retry.verification?.attempts?.length,2);
assert.equal(retry.verification?.attempts?.[0].outcome,"FAILED");
assert.equal(retry.verification?.status,"PARTIALLY VERIFIED");
assert(verify(files,"a.ts","typescript").modules?.some(m=>m.includes("MISSING DEPENDENCY")));
assert(verify({...files,"a.ts":files["a.ts"].replace("BASE","base")},"a.ts","typescript").modules?.some(m=>m.includes("CONFIRMED VALID")));
const redundant=ts("const x=3;export const y=x!;");
assert.equal(redundant.refactoredCode,"const x=3;export const y=x;");
assert.equal(redundant.verification?.status,"PARTIALLY VERIFIED");
assert.equal(verify({"a.ts":"export const n:any=1"},"a.ts","typescript","export const n:any=1; console.log(n)").verification?.status,"FAILED");
const timer=react("declare function useEffect(fn:()=>void, deps:unknown[]):void; function Clock(){useEffect(()=>{setInterval(()=>alert(1),100)},[])}");
assert.match(timer.refactoredCode,/clearInterval/);
assert.equal(timer.verification?.syntax,"PASSED");
async function mock(){
 const old=globalThis.fetch;
 const call=(retry:number)=>POST(new Request("http://localhost/api/audit",{method:"POST",body:JSON.stringify({code:"export const n:any=4",mode:"ai",retry,apiKey:"mock-only"})}));
 let requests=0;
 try{
  globalThis.fetch=async(_url,init)=>{
   requests++;
   assert(String(init?.body).includes("explicit-any"));
   return Response.json({choices:[{message:{content:JSON.stringify({...SAMPLE_PRESETS[0].demoResult,refactoredCode:"export const n=4"})}}]});
  };
  for(const n of [1,2,3])assert.equal((await call(n)).status,200);
  assert.equal((await call(4)).status,400);
  assert.equal(requests,3);
  console.log("Structural, Python hints, retry, local module, suggestions and mocked API checks passed");
 }finally{globalThis.fetch=old}
}
void mock();
