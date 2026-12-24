import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {verify} from "../lib/analysis/engine";

const audit=(code:string)=>verify({"fixture.js":code},"fixture.js","javascript");
const globalSource="var widgetCount=3; globalThis.observed=globalThis.widgetCount";
const credentialSource="const password=process.env.SERVICE_PASSWORD || 'fixture-default'; globalThis.observed=password";
for(const [source,expected] of [[globalSource,3],[credentialSource,"fixture-default"]] as const){
 const result=audit(source);
 assert.equal(result.refactoredCode,source);
 const context={process:{env:{}},observed:undefined};
 runInNewContext(result.refactoredCode,context,{timeout:500});
 assert.equal(context.observed,expected);
}
const request="fetch('http://example.test/data').then(r=>observe(r.status))";
async function checkRequest(){
 const result=audit(request);
 assert.equal(result.refactoredCode,request);
 const calls:unknown[]=[];
 await runInNewContext(result.refactoredCode,{
  fetch:(url:string)=>{calls.push(url);return Promise.resolve({status:404})},
  observe:(status:number)=>calls.push(status)
 },{timeout:500});
 assert.deepEqual(calls,["http://example.test/data",404]);
}
const local="function total(){var n=3;n++;return n} total()";
const rewritten=audit(local);
assert.match(rewritten.refactoredCode,/let n=3/);
assert.equal(runInNewContext(rewritten.refactoredCode),runInNewContext(local));
assert.equal(rewritten.verification?.decision,"eligible-for-review");
const hoisted="function read(){return nested();var count=3;function nested(){return count}} read()";
assert.equal(audit(hoisted).refactoredCode,hoisted);
void checkRequest();
