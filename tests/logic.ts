import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

const pairs = [
  ["ts", "export function f(x:number){return x < 2 && x >= 2}", "export function f(x:number){return x < 2 && x >= 1}"],
  ["js", "export function f(x){return x !== 'a' || x !== 'b'}", "export function f(x){return x !== 'a' && x !== 'b'}"],
  ["tsx", "export function View({x}:{x:number}){return x > 8 && x < 3 ? <b/> : null}", "export function View({x}:{x:number}){return x > 2 && x < 3 ? <b/> : null}"],
  ["ts", "export function f(x:number){if(x=3)return x}", "export function f(x:number){if((x=3))return x}"],
  ["js", "export function f(x){if(x===1)return 2;else if(x===1)return 3}", "export function f(x){if(x===1)return 2;else if(x===2)return 3}"],
  ["ts", "export function f(x:number){switch(x){case 1:return 0;case 1:return 2}}", "export function f(x:number){switch(x){case 1:return 0;case 2:return 2}}"],
  ["js", "export function f(){return 1; throw Error()}", "export function f(x){if(x)return 1; throw Error()}"],
  ["js", "export const value=4 % 0", "export const value=0 % 4"],
  ["ts", "export const value=4 / (0)", "export const value=4 / 0.25"],
  ["py", "def f(x):\n    return x // 0", "def f(x):\n    return x // 10"],
  ["py", "def f():\n    return 1\n    return 2", "def f(x):\n    if x: return 1\n    return 2"],
  ["py", "def f(x):\n    raise ValueError()\n    x += 1", "def f(x):\n    if x: raise ValueError()\n    x += 1"],
] as const;

const expected = [
  "contradictory-condition", "contradictory-condition", "contradictory-condition",
  "condition-assignment", "repeated-branch", "duplicate-case", "TS7027",
  "zero-divisor", "zero-divisor", "zero-divisor", "unreachable-statement", "unreachable-statement"
];
let tp=0, fp=0;
for (const [index, [ext,bad,good]] of pairs.entries()) {
  const file="input."+ext;
  const lang=({ts:"typescript",js:"javascript",tsx:"react",py:"python"} as const)[ext];
  const findings=(code:string)=>verify({[file]:code},file,lang).issues.map(i=>i.rule);
  const hits=findings(bad), noise=findings(good);
  if(hits.includes(expected[index])) tp++;
  else console.error("Missing",expected[index],bad,hits);
  if(noise.length) fp++;
}
console.log({tp,fp,tn:pairs.length-fp,fn:pairs.length-tp});
assert.equal(tp,pairs.length);
assert.equal(fp,0);
