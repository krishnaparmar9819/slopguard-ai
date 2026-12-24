import assert from "node:assert/strict";
import { diagnose } from "../lib/analysis/compiler";

const parser = "import {parser} from '@lezer/python'; ";
const cases = [
  ["Invalid export", "import {missing} from '@lezer/common'; export {missing}"],
  ["Missing property", parser+"parser.parse('x').missingMethod()"],
  ["Incorrect arguments", parser+"parser.parse(42)"],
  ["Incorrect arguments", parser+"parser.parse()"],
  ["Incorrect arguments", "const n=3; n()"],
  ["Incorrect arguments", "function f(x:number){return x} f(...[1,2])"],
  ["Missing property", "Math.missingMethod()"],
  ["Invalid export", "import {missing} from 'node:path'; export {missing}"],
  ["clean", parser+"parser.parse('x')"],
  ["clean", "import {Tree} from '@lezer/common'; export const t=Tree.empty"],
  ["clean", "import {join} from 'node:path'; join('a','b')"],
  ["clean", "Math.max(1,2)"],
  ["clean", "function f(x:number){return x} f(1)"],
  ["clean", "import {useState} from 'react'; export const useFlag=()=>useState(false)"],
  ["missing", "import {run} from 'unknown-local-dependency'; run()"],
  ["missing", "import {run} from './absent'; run()"],
] as const;
let tp=0,fp=0,tn=0,fn=0;
for(const [expected,code] of cases){
  const {issues}=diagnose({"a.ts":code},"a.ts");
  const invalid=issues.filter(i=>["Invalid export","Missing property","Incorrect arguments"].includes(i.category));
  if(expected==="clean"||expected==="missing"){
    if(expected==="clean")assert.deepEqual(issues,[]);
    if(invalid.length)fp++;else tn++;
    if(expected==="missing")assert(issues.some(i=>i.classification==="MISSING DEPENDENCY"));
  }else if(invalid.some(i=>i.category===expected))tp++;
  else fn++;
  console.log(expected,issues.map(i=>i.rule));
}
console.log({tp,fp,tn,fn});
assert.equal(fn+fp,0);
const mixed=diagnose({"a.ts":"import {join} from 'node:path'; import {fake} from 'node:fs'; export {join,fake}"},"a.ts");
assert.match(mixed.modules![0],/CONFIRMED VALID/);
assert.match(mixed.modules![1],/CONFIRMED INVALID/);
const unavailable=diagnose({"a.ts":"import 'node:missing-example-module'"},"a.ts");
assert(unavailable.issues.some(i=>i.classification==="UNAVAILABLE NODE BUILTIN"));
