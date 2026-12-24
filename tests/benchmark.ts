import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import {grade} from "../lib/analysis/score";
import {POST} from "../app/api/audit/route";
import {SAMPLE_PRESETS} from "../lib/samples";
const cases:string[][]=[
["export const n=42",""],
["export function sum(x:number){return x+1}",""],
["export const App=()=> <div/>","","tsx"],
["def add(a,b): return a+b","","py"],
["export const x=;","TS1109"],
["export const x:number=true","TS2322"],
["export const x=[1].fake()","TS2339"],
["Math.max(\"bad\")","TS2345"],
["JSON.parse()","TS2554"],
["missingName()","TS2304"],
["let n=1;let n=2","TS2451"],
["function f(){return 1; alert(2)}","TS7027"],
["import {x} from \"not-installed\"","TS2307"],
["useEffect(()=>run())","effect-dependencies"],
["useEffect(()=>{setInterval(run,10)},[])","effect-cleanup"],
["fetch(\"/path\")","unhandled-fetch","js"],
["JSON.parse(raw)","unsafe-json"],
["try{JSON.parse(raw)}catch(e){throw e}","!unsafe-json"],
["eval(input)","dynamic-eval"],
["new Function(\"x\")","dynamic-function"],
["<div dangerouslySetInnerHTML={{__html:x}}/>","react-html","tsx"],
["node.innerHTML=value","dom-html"],
["const password=\"fixture\"","literal-secret"],
["fetch(\"http://example.org\")","http-url"],
["const q=`SELECT * FROM t WHERE id=${name}`","sql-interpolation"],
["def foo(items=[]): return items","mutable-default","py"],
["try: work()\nexcept: pass","bare-except","py"],
["export let a:any","explicit-any"],
["var x=1","legacy-var"],
["console.log(1)","debug-log"],
["print(123)","debug-print","py"],
["// TODO: review","unfinished-comment"],
["try{foo()}catch{}","empty-catch"],
["if(a){if(b){if(c){foo()}}}","deep-nesting"],
["// aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","long-line"],
["// eval(x)",""],
["export const s=\"console.log(x)\"",""],
["export const u=\"https://example.org\"",""],
["await fetch(\"/\")","!unhandled-fetch"],
["useEffect(()=>run(),[])","!effect-dependencies"],
["def bad(:","syntax","py"],
["def ok(a=None): return a","!mutable-default","py"],
["export const b=1","","js"],
["export const x=Math.abs(-1)",""],
["export type X=unknown","!explicit-any"],
["fetch(\"/\").catch(console.error)","!unhandled-fetch"],
["export const s=\"abc\".doesNotExist()","TS2339"],
["const x=3; x=4","TS2588"],
["# print(x)","","py"],
["try: read()\nexcept ValueError: pass","!bare-except","py"],
["export const t = \"eval(input)\"",""],
["export const add=(a:number,b:number)=>a+b; add(1)","TS2554"]
];
async function main(){
 const start=performance.now();
 let tp=0,fp=0,fn=0,changed=0,passed=0;
 const cohort=[9,14,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35];
 const times:number[]=[];
 let strict=0, introduced=0;
 for(const [index,[code,target,ext="ts"]] of cases.entries()){
 const file="case."+ext;
 const lang=ext==="py"?"python":ext==="js"?"javascript":ext==="tsx"?"react":"typescript";
 const began=performance.now();
 const result=verify({[file]:code},file,lang);
 times.push(performance.now()-began);
 if(cohort.includes(index+1)){
   const v=result.verification!;
   if(result.refactoredCode!==code&&v.syntax==="PASSED"&&v.types==="PASSED"&&v.status!=="FAILED")strict++;
   introduced+=v.introduced.length;
   console.log(index+1,v.status,v.types,JSON.stringify(v.introduced));
 }
 const positive=!!target&&!target.startsWith("!");
 const hit=target?result.issues.some(i=>i.rule===target.replace(/^!/,"")):!!result.issues.length;
 if(positive&&hit)tp++;
 if(positive&&!hit)fn++;
 if(!positive&&hit)fp++;
 if(positive!==hit)console.log("Mismatch",code,target,result.issues.map(i=>i.rule));
 if(result.refactoredCode!==code){changed++;if(result.verification?.syntax==="PASSED"&&result.verification.types==="PASSED"&&result.verification.status!=="FAILED")passed++}
 }
 console.log({count:cases.length,tp,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),changed,passed,ms:Math.round(performance.now()-start)});
 times.sort((a,b)=>a-b);
 console.log({p95Ms:times[Math.ceil(times.length*.95)-1],strict,original:cohort.length,medianMs:(times[25]+times[26])/2});
 console.log({introduced});
 assert.equal(introduced,0,"Original proposals must not introduce findings");
 assert.equal(grade(79),"D");
 const files={"a.ts":"export const a=1"};
 assert.equal(verify(files,"a.ts","typescript").slopScore,0);
 assert.equal(verify(files,"a.ts","typescript","export const a:string=3").verification?.status,"FAILED");
 assert.equal(verify(files,"a.ts","typescript","// deleted").verification?.status,"FAILED");
 assert(verify({...files,"b.ts":"import {missing} from './a'; missing()"},"b.ts","typescript").issues.some(i=>i.rule==="TS2305"));
 const call=(data:object)=>POST(new Request("http://localhost/api/audit",{method:"POST",body:JSON.stringify(data)}));
 assert.equal((await call({code:""})).status,400);
 assert.equal((await call({code:"x",mode:"ai"})).status,401);
 assert.equal((await call({code:"a".repeat(21000)})).status,413);
 for(const sample of SAMPLE_PRESETS)assert((await (await call({code:sample.sloppyCode,language:sample.language})).json()).verification);
 assert.equal(fn+fp,0);
 // Separate evaluation set, fixed after development checks.
 const evaluation=[
   ['export const s = "sample".toUpperCase()',false],
   ['export const bytes = new Uint8Array(2); bytes.missing()',true],
   ['export function named(s:string){return s.trim()}',false],
   ['export const ok:boolean=42',true],
   ['export const map = new Map<string,number>(); map.set("a",2)',false],
   ['export function increment(x:number){return x+1} increment(false)',true]
 ] as const;
 for(const [source,expected] of evaluation){
   const found=verify({"held.ts":source},"held.ts","typescript").issues.some(i=>i.source==="TypeScript compiler");
   assert.equal(found,expected,source);
 }
 console.log("6 separate compiler controls and integration assertions passed");
}
void main();

assert.deepEqual([0,1,15,16,30,31,50,51,75,76,100].map(grade),["Unrated","S","S","A","A","B","B","C","C","D","D"]);
