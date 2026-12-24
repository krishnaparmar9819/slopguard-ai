import assert from "node:assert/strict";
import {diagnose} from "../lib/analysis/compiler";

// Each pair specifies the expected diagnostic, a risky operation and a safe control.
const cases = [
  ["TS18047", "export function read(x:string|null){return x.length}", "export function read(x:string|null){return x?.length}"],
  ["nullable-assertion", "export function read(x:string|null){return x!.length}", "export function read(x:string|null){if(x===null)return 0;return x!.length}"],
  ["nullable-assertion", "export function run(f?:()=>void){f!()}", "export function run(f?:()=>void){f?.()}"],
  ["invalid-index", "export const x=[1,2][2]", "export const x=[1,2][1]"],
  ["invalid-index", "export const x='abc'[-1]", "export const x='abc'.at(-1)"],
  ["invalid-index", "export function pick(i:0|3){if(i===3)return ['a'][i]}", "export function pick(i:0|3){if(i===0)return ['a'][i]}"],
  ["zero-divisor", "export const v=4/0", "export const v=0/4"],
  ["zero-divisor", "export function rate(n:0|2){if(n===0)return 9/n}", "export function rate(n:0|2){if(n!==0)return 9/n}"],
  ["zero-divisor", "const z=0; export const v=8%z", "export function rem(z:number){if(!z)return 0;return 8%z}"],
  ["TS2345", "export const v=Math.sqrt('4')", "export const v=Math.sqrt(4)"],
  ["argument-range", "export const v='a'.repeat(-1)", "export const v='a'.repeat(0)"],
  ["argument-range", "export const v=(1).toFixed(101)", "export const v=(1).toFixed(100)"],
  ["argument-range", "export function fmt(x:0|2){if(x===0)return (5).toPrecision(x)}", "export function fmt(x:0|2){if(x!==0)return (5).toPrecision(x)}"],
] as const;

const scan=(code:string)=>diagnose({"input.ts":code},"input.ts").issues.map(i=>i.rule);
let tp=0,fp=0;
for(const [expected,bad,good] of cases){
  if(scan(bad).includes(expected))tp++;
  else console.log("Miss",bad);
  if(scan(good).length){fp++;console.log("Unexpected",good)}
}
console.log({tp,fp,fn:cases.length-tp,tn:cases.length-fp});
assert.equal(tp,cases.length);
assert.equal(fp,0);
