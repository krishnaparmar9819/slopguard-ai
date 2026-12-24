import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

const pairs = [
  ["linear-membership", "export function f(xs:number[],ids:number[]){for(const x of xs)if(ids.includes(x))return x}",
   "export function f(xs:number[],ids:Set<number>){for(const x of xs)if(ids.has(x))return x}"],
  ["linear-membership", "export function f(xs:string[],ids:string[]){for(let i=0;i<xs.length;i++)if(ids.includes(xs[i]))return i}",
   "export function f(xs:string[]){for(const x of xs)if(['a','b'].includes(x))return x}"],
  ["redundant-string", "export const tidy=(s:string)=>s.trim().trim()",
   "export const tidy=(s:string)=>s.trim().toLowerCase()"],
  ["redundant-string", "export const tidy=(s:string)=>s.toUpperCase().toUpperCase()",
   "export const tidy=(s:{trim():{trim():string}})=>s.trim().trim()"],
  ["loop-allocation", "export function f(xs:string[]){for(const x of xs)if(new RegExp('abc').test(x))return x}",
   "export function f(xs:string[]){for(const x of xs)if(new RegExp(x).test('abc'))return x}"],
  ["loop-allocation", "export function f(xs:string[]){for(const x of xs)if(new RegExp('x','i').test(x))return x}",
   "export function f(xs:string[]){for(const x of xs)if(new RegExp('x','g').test(x))return x}"],
  ["cache-growth", "const cache=new Map<string,string>(); export function save(k:string){cache.set(k,k)}",
   "const cache=new Map<string,string>(); export function save(k:string){if(cache.size>=50)cache.clear();cache.set(k,k)}"],
  ["cache-growth", "const memo=new Map<number,number>(); export function save(k:number){memo.set(k,k+1)}",
   "export function save(k:number){const memo=new Map<number,number>();memo.set(k,k+1);return memo}"],
  ["lost-interval", "export function start(){setInterval(()=>Date.now(),1000)}",
   "export function start(){return setInterval(()=>Date.now(),1000)}"],
  ["lost-interval", "export function start(){window.setInterval(()=>Date.now(),1000)}",
   "export function start(){const id=setInterval(()=>Date.now(),1000);return ()=>clearInterval(id)}"]
] as const;

const times:number[]=[];
let tp=0,fp=0;
for(let round=0;round<4;round++){
  for(const [rule,bad,good] of pairs){
    for(const code of [bad,good]){
      const start=performance.now();
      const result=verify({"case.ts":code},"case.ts","typescript");
      if(round)times.push(performance.now()-start);
      if(round===0){
        if(code===bad&&result.issues.some(i=>i.rule===rule))tp++;
        if(code===good&&result.issues.length){fp++;console.log(code,result.issues.map(i=>i.rule))}
      }
    }
  }
}
times.sort((a,b)=>a-b);
const mid=times.length/2;
console.log({tp,fp,tn:pairs.length-fp,fn:pairs.length-tp,median:(times[mid-1]+times[mid])/2,p95:times[Math.ceil(times.length*.95)-1]});
assert.equal(tp,pairs.length);
assert.equal(fp,0);
