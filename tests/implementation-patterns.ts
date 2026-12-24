import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

// Each row pairs a target rule with a defect and a nearby clean control.
const pairs = [
  ["ts","incomplete-implementation","export function save(){throw new Error('Not implemented')}","export function save(){throw new Error('Missing record')}"],
  ["js","placeholder-return","export const load=()=> 'TODO'","export const load=()=> 'pending'"],
  ["ts","placeholder-return","export function load(){return 'implement me'}","export function load(){return null}"],
  ["js","identical-branches","export function fee(x){return x ? 5 : 5}","export function fee(x){return x ? 5 : 6}"],
  ["tsx","identical-branches","export function Panel(x:boolean){if(x)return 'on';else return 'on'}","export function Panel(x:boolean){if(x)return 'on';else return 'off'}"],
  ["js","contradictory-condition","export const valid=x=>x===3 && x!==3","export const valid=x=>x===3 || x===4"],
  ["js","contradictory-condition","export const valid=x=>x!==3 || x===3","export const valid=x=>x!==3 && x!==4"],
  ["js","contradictory-condition","export const valid=x=>x>8 && x<3","export const valid=x=>x>=3 && x<=3"],
  ["py","incomplete-implementation","def load():\n    raise NotImplementedError()","def load():\n    raise ValueError()"],
  ["py","placeholder-return","def load():\n    return 'TODO'","def load():\n    return None"],
] as const;
let tp=0,fp=0;
for(const [ext,rule,bad,good] of pairs){
  const file="sample."+ext;
  const language=({ts:"typescript",js:"javascript",tsx:"react",py:"python"} as const)[ext];
  const scan=(code:string)=>verify({[file]:code},file,language).issues;
  if(scan(bad).some(i=>i.rule===rule))tp++;
  else console.log("Miss",bad);
  if(scan(good).length)fp++;
}
console.log({tp,fp,tn:pairs.length-fp,fn:pairs.length-tp,accuracy:(tp+pairs.length-fp)/(2*pairs.length)});
assert.equal(tp,pairs.length);
assert.equal(fp,0);
