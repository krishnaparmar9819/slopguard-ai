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

const floating="fetch('/api/tasks')";
const wide="// "+"word ".repeat(30);
assert.equal(check(wide).refactoredCode,wide);
assert.equal(check(wide).verification?.decision,"manual-review-required");
assert.equal(check(wide,wide.replace("word ","word\n// ")).verification?.status,"NOT RUN");
for(const source of [
 "export async function refresh(fetch:typeof globalThis.fetch){fetch('/data')}",
 "export async function refresh(Error:ErrorConstructor){fetch('/data')}"
])assert.equal(check(source).refactoredCode,source);
const logged=check(floating+".catch(console.error)");
assert.equal(logged.slopScore,16);
assert.equal(logged.craftGrade,"A");
assert.equal(logged.metrics.security,84);
assert.match(logged.refactoredCode,/response\.ok/);
assert.doesNotMatch(logged.refactoredCode,/console\.error/);
assert.deepEqual(logged.verification?.introduced,[]);
const nonFetch=check("Promise.reject(new Error()).catch(console.error)");
assert(nonFetch.slopScore>15&&nonFetch.metrics.security<100);
for(const s of [floating,"fetch('http://example.org')"]){
 const r=check(s);
 assert.match(r.refactoredCode,/await fetch/);
 assert.match(r.refactoredCode,/if \(!response\.ok\)/);
 assert.doesNotMatch(r.refactoredCode,/console\.error/);
 assert.equal(r.verification?.status,"PARTIALLY VERIFIED");
 assert.deepEqual(r.verification?.introduced,[]);
}
const effect=(body:string)=>{
 const code="import {useEffect} from 'react';export function App(){useEffect(()=>{"+body+"},[]);return null}";
 return verify({"view.tsx":code},"view.tsx","react");
};
const request=effect("fetch('/data', {credentials:'omit'});");
assert.equal(request.verification?.status,"PARTIALLY VERIFIED");
for(const token of ["AbortController","signal: effectController.signal","effectController.abort()","effectResponse.ok","catch (","credentials:'omit'"])
 assert(request.refactoredCode.includes(token),token);
assert.deepEqual(request.verification?.introduced,[]);
assert(!effect("fetch('/data', {signal: AbortSignal.timeout(10)});").refactoredCode.includes("effectController"));
const py=(code:string)=>verify({"test.py":code},"test.py","python");
for(const item of ["str","int","object"]){
 const raw=item==="object"?"items":"items: list["+item+"]";
 const r=py("def collect("+raw+"=[]): return items");
 assert(r.refactoredCode.includes("items: Optional[List["+item+"]] = None) -> List["+item+"]:"),r.refactoredCode);
 assert.equal(r.verification?.syntax,"PASSED");
 assert.equal(r.verification?.types,"UNSUPPORTED");
 assert.equal(r.verification?.decision,"manual-review-required");
}
for(const code of ["try: work()\nexcept: pass","print(123)"]){
 const r=py(code);
 assert.equal(r.refactoredCode,code);
 assert.equal(r.verification?.decision,"manual-review-required");
}
const sql="const q=`SELECT * FROM t WHERE id=${name}`";
assert.equal(check(sql).refactoredCode,sql);
assert.equal(check(sql).verification?.decision,"manual-review-required");
const bound=py("import sqlite3\ndb=sqlite3.connect('demo.db')\ndb.execute(f'SELECT * FROM orders WHERE id={uid}')");
assert.match(bound.issues[0].fixSuggestion,/WHERE id=\?.*\(uid,\)/);
assert.equal(bound.verification?.decision,"manual-review-required");

assert.match(py("print(123)").issues[0].fixSuggestion,/value: int/);
assert.match(py("print('status')").issues[0].fixSuggestion,/value: str/);
assert.equal(check("const n=1;fetch('/task');save(n)").refactoredCode,"const n=1;fetch('/task');save(n)");

const tail=check("export async function refresh(){fetch('/data')}");
assert.equal(tail.verification?.status,"PARTIALLY VERIFIED");
assert.match(tail.refactoredCode,/await fetch/);
const chain=check("fetch('/text').then(r=>r.text())");
assert.match(chain.refactoredCode,/\.then\(r=>r.text\(\)\)/);
assert.equal(chain.verification?.status,"PARTIALLY VERIFIED");
assert.match(py("def index(entries={}): return entries").refactoredCode,/Optional\[Dict\[object, object\]\]/);
