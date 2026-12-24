import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

// Distinct examples for each error family. No upstream paths or label lookup.
const pairs=[
 ["declaration placement","while (ready) const item = next();","while (ready) { const item = next(); }"],
 ["statement context","if (ready) return 42;","function read(){ if (ready) return 42; }"],
 ["cover grammar","const data = {limit=20};","const {limit=20} = options;"],
 ["contextual keywords","function* walk(yield){yield 4}","function* walk(item){yield item}"],
 ["rest placement","const [first,...tail,last] = rows;","const [first,...tail] = rows;"],
 ["meta properties","function build(){return new.owner}","function build(){return new.target}"],
 ["super","class Child extends Base {constructor(){new super()}}","class Child extends Base {constructor(){super()}}"],
 ["loop initializer","for (const item=3 of rows) use(item);","for (const item of rows) use(item);"],
 ["assignment target","(total * scale) = 12;","total *= scale;"],
 ["duplicate binding","const [key,key] = pair;","const [key,value] = pair;"],
 ["module syntax","function run(){export const n=2}","export const run=()=>2"],
 ["accessors","class Box {get size(unit){return unit}}","class Box {get size(){return 2}}"],
 ["script comments","export const ok=1;\n<!-- legacy","<!-- legacy\nconst ok=1;"],
 ["contextual let","'use strict'; for(let();ready;)break;","for(let();ready;)break;"]
];
const check=(code:string)=>verify({"sample.js":code},"sample.js","javascript",code).verification!.syntax;
for(const [category,invalid,valid] of pairs){
 assert.equal(check(invalid),"FAILED",category);
 assert.equal(check(valid),"PASSED",category);
}
for(const valid of ["class Entry { value=3 }","export default class {}","await load()","const π=3.14;"])
 assert.equal(check(valid),"PASSED");
const draft=verify({"sample.js":"var value = 1;"},"sample.js","javascript","const [x,...tail,z]=rows");
assert.equal(draft.verification?.status,"FAILED");
assert.equal(draft.verification?.syntax,"FAILED");
assert.equal(verify({"a.ts":"export const n:number=1"},"a.ts","typescript").verification?.syntax,"PASSED");
assert.equal(verify({"a.jsx":"export const View=()=> <div/>"},"a.jsx","react").verification?.syntax,"PASSED");
console.log("14 grammar pairs, 4 modern controls, invalid draft and TS/JSX routing passed");
