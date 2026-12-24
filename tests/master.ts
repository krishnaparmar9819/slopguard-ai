import OpenAI from "openai";
import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import {redact,validFile} from "../lib/privacy";
import {POST} from "../app/api/audit/route";
const check=(s:string,c?:string)=>verify({"a.ts":s},"a.ts","typescript",c);
const original="export function cost(x:any){return x*3}";
for(const draft of ["return 0","return x*2","","return x","return x+3"])
 assert.equal(check(original,"export function cost(x:number){"+draft+"}").verification?.status,"FAILED");
assert.equal(check(original,original.replace("x:any","x:number,y:number")).verification?.status,"FAILED");
for(const s of [original,"// notes\n"+original,original.replace("*"," * ")])
 assert.equal(check(original,s).verification?.status,"NOT RUN");
const get="fetch('/api')";
assert(check(get).slopScore>check(get+".catch(console.error)").slopScore);
assert(check(get+".catch(console.error)").slopScore>0);
for(const s of [get+".catch(()=>null)","export function read(){return "+get+"}",
 "export async function read(){const r=await "+get+"; if(!r.ok)throw Error();return r}",
 "export function read(signal:AbortSignal){return fetch('/',{signal})}",
 "export function read(client:{fetch():Promise<number>}){return client.fetch()}"])
 assert(!check(s).issues.some(i=>i.rule==="fetch-policy"),s);
const missing=check("import data from 'outside';export default data");
assert(missing.incomplete&&missing.slopScore===0);
assert(check("eval('1');eval('2');eval('3');eval('4')").slopScore>=52);
assert(validFile("PasswordInput.tsx"));
const ordinary='export const passwordFieldId="password-input"';
assert.equal(redact(ordinary),ordinary);
assert.equal(check(ordinary).slopScore,0);
assert.equal(check("export function label(s:string){return s.toUppercase()}").verification?.status,"PARTIALLY VERIFIED");
for(const [id,code] of [
 [14,"declare function run():void; useEffect(()=>run())"],
 [15,"declare function run():void; useEffect(()=>{setInterval(run,10)},[])"],
 [17,"declare const raw:string; JSON.parse(raw)"],
 [34,"declare const a:boolean,b:boolean,c:boolean;declare function foo():void; if(a){if(b){if(c){foo()}}}"]
] as const){
 const s=(id<17?"import {useEffect} from 'react'; ":"")+code;
 const r=check(s);
 console.log("Context",id,r.verification?.status,r.verification?.introduced.length,r.issues.map(i=>i.rule));
}
async function mocks(){
 const old=globalThis.fetch;
 try{
 const run=(code=ordinary,signal?:AbortSignal)=>POST(new Request("http://localhost/api/audit",{method:"POST",signal,body:JSON.stringify({code,mode:"ai",apiKey:"mock-only"})}));
 let calls=0;
 globalThis.fetch=async()=>{calls++;return Response.json({error:{message:"private marker"}},{status:401})};
 assert.equal((await run('const password="fixture"')).status,422);
 assert.equal((await run(ordinary,AbortSignal.abort())).status,499);
 assert.equal(calls,0);
 const res=await run();
 assert.equal(res.status,401);
 assert(!(await res.text()).includes("private marker"));
 globalThis.fetch=async()=>Response.json({choices:[{message:{content:"invalid"}}]});
 assert.equal((await run()).status,500);
 globalThis.fetch=async()=>{throw new OpenAI.APIConnectionTimeoutError()};
 assert.equal((await run()).status,504);
 console.log("Master regression and mocked boundary checks passed");
 }finally{globalThis.fetch=old}
}
void mocks();

assert(validFile("lib.ts"));
assert(!validFile("lib.d.ts"));
assert(!redact('password="test\\"suffix"').includes("suffix"));
assert(check('export const query="SELECT a FROM products WHERE code='+'$'+'{sample}"').issues.every(i=>i.rule!=="sql-interpolation"));
const flow=verify({"demo.js":"// @flow\nexport function inc(n: number): number {return n+1}"},"demo.js","javascript");
assert.equal(flow.verification?.status,"UNSUPPORTED");
assert.equal(flow.refactoredCode.startsWith("// @flow"),true);
assert.deepEqual(verify({"src/a.ts":"import {b} from './b';export const a=b","src/b.ts":"export const b=3"},"src/a.ts","typescript").issues,[]);
assert(check("try { localStorage.clear() } catch { // Optional cache\n}").issues.every(i=>i.rule!=="empty-catch"));
assert(verify({"app.py":'config["SECRET_KEY"] = "demo-value"'},"app.py","python").issues.some(i=>i.rule==="literal-secret"));
