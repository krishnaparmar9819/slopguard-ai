import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

const loop=(body:string)=>"export function read(xs:number[]){for(let i=0;i<=xs.length;i++){"+body+"}}";
const cases:[string,boolean,string][]=[
 ["loop-bound",true,loop("void xs[i]")],
 ["loop-bound",true,loop("void xs [ i ]")],
 ["loop-bound",false,loop("/* xs[i] */ void i")],
 ["loop-bound",false,loop("void 'xs[i]'")],
 ["loop-bound",false,loop("xs.forEach((i)=>void xs[i])")],
 ["loop-bound",false,loop("{const i=0;void xs[i]}")],
 ["loop-bound",false,loop("if(i<xs.length)void xs[i]")],
 ["loop-bound",false,loop("xs[i]=i")],
 ["timer-string",true,"setTimeout('refresh()',500)"],
 ["timer-string",true,"window.setInterval('refresh()',500)"],
 ["timer-string",false,"export function f(setTimeout:(label:string)=>void){setTimeout('refresh')}"],
 ["timer-string",false,"const window={setInterval(s:string){return s}};window.setInterval('label')"],
 ["timer-string",true,"export function f(setTimeout:(s:string)=>void){setTimeout('label')} setTimeout('refresh()',100)"],
 ["async-foreach",true,"[1,2].forEach(async x=>x+1)"],
 ["async-foreach",true,"new Set([1]).forEach(async x=>x+1)"],
 ["async-foreach",false,"const queue={async forEach(cb:()=>Promise<number>){return await cb()}};queue.forEach(async()=>1)"],
 ["async-foreach",false,"[1].forEach(x=>x+1)"]
];
let tp=0,fp=0,tn=0,fn=0;
for(const [rule,expected,code] of cases){
 const hits=verify({"scope.ts":code},"scope.ts","typescript").issues.filter(i=>i.rule===rule);
 const hit=hits.length>0;
 if(hit&&expected)tp++;
 else if(hit)fp++;
 else if(expected)fn++;
 else tn++;
 if(expected)assert.equal(hits.length,1,code);
 if(hit!==expected)console.log(rule,code);
}
console.log({tp,fp,tn,fn,precision:tp/(tp+fp),recall:tp/(tp+fn)});
assert.equal(fp+fn,0);
