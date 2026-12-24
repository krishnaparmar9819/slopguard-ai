import assert from "node:assert/strict";
import {diagnose} from "../lib/analysis/compiler";

const pairs = [
  ["py","python-api","x=str(value)\nx.trim()","def f(str): return str(value).trim()"],
  ["py","python-api","a=b=[]\nb.push(1)","b=[]\na=b=client\nb.push(1)"],
  ["py","python-api","a,b=('txt',[])\nb.push(1)","b=[]\na,b=pair\nb.push(1)"],
  ["py","python-api","def f(xs:list[int]): xs.push(1)","def f(xs:list[int]): xs.append(1)"],
  ["py","python-api","a='x'\nb=a+'!'\nb.trim()","a='x'\na=custom\na.trim()"],
  ["py","python-api","x=list(values)\nx.push(2)","list=custom\nx=list(values)\nx.push(2)"],
  ["js","invalid-index","const s='abc';export const x=s[3]","let s='abc';s='abcd';export const x=s[3]"],
  ["ts","invalid-index","export function f(s:'hi'|'long'){if(s==='hi')return s[2]}","export function f(s:'hi'|'long'){if(s==='long')return s[2]}"],
  ["tsx","invalid-index","export function Tag({s}:{s:'A'|'B'}){return <b>{s[1]}</b>}","export function Tag({s}:{s:'A'|'BC'}){return <b>{s[1]}</b>}"],
] as const;
let tp=0,fp=0;
for(const [ext,rule,bad,good] of pairs){
  const file="input."+ext;
  const hit=(code:string)=>diagnose({[file]:code},file).issues.some(i=>i.rule===rule);
  if(hit(bad))tp++;else console.log("Miss",bad);
  if(hit(good)){fp++;console.log("False positive",good)}
}
console.log({tp,fp,tn:pairs.length-fp,fn:pairs.length-tp});
assert.equal(tp,pairs.length);
assert.equal(fp,0);
const update="a=[]\nb=[]\na+=b\na.push(1)\nb.push(2)";
assert.deepEqual(diagnose({"x.py":update},"x.py").issues.filter(i=>i.rule==="python-api").map(i=>i.line),[4,5]);
