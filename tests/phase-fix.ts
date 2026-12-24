import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import matrix from "../docs/matrix-freeze.json";
import type {SupportedLanguage} from "../types/audit";

function check(code:string) {
  return verify({"input.ts":code},"input.ts","typescript");
}
for(const body of [
  "if (Date.now()) { var offset = 2; offset++; }",
  "for (const price of [3, 4]) { var sum = price; sum += 1; }",
  "try {\r\n  var digits = 2; // retain\r\n  digits--;\r\n} finally { Date.now() }"
]){
  const source="(function(){"+body+"})();";
  const result=check(source);
  assert.equal(result.refactoredCode,source.replace("var ","let "));
  assert.equal(result.verification?.decision,"eligible-for-review");
  assert.equal(check(result.refactoredCode).refactoredCode,result.refactoredCode);
}
for(const source of [
  "if (Date.now()) { var n = 3; } void n;",
  "if (Date.now()) { void n; var n = 3; }",
  "for (const x of [1,2]) { var total=x; setTimeout(()=>String(total)) }",
  "for (const x of [1,2]) { var value; value ??=x; }",
  "if (Date.now()) { var cost = 4; void cost; } export const basket = {cost};",
  "try { var sum = 1; sum++; } finally { void sum }",
  "if (Date.now()) { var count = 1; count++; } eval('count')"
]) assert.equal(check(source).refactoredCode,source);
let eligible=0, strict=0, introduced=0;
const safe=matrix.cases.filter(c=>c.fix==="safe");
for(const {ext,language,code} of safe){
  const name="sample."+ext;
  const r=verify({[name]:code},name,language as SupportedLanguage);
  const v=r.verification!;
  if(v.decision==="eligible-for-review")eligible++;
  introduced+=v.introduced.length;
  if(r.refactoredCode!==code&&v.syntax==="PASSED"&&v.types==="PASSED"&&v.status==="PARTIALLY VERIFIED"&&
     !v.introduced.length&&!v.remaining.length&&v.resolved.length&&
     verify({[name]:r.refactoredCode},name,language as SupportedLanguage).refactoredCode===r.refactoredCode) strict++;
}
assert.equal(introduced,0);
console.log({cases:safe.length,eligible,strict,introduced});

// This program is repository-authored. Never execute an upload or a response
// from an external model. Require exact expected output before evaluating it.
const fixture=[
  "(function(){const observations=[];",
  "for (const price of [9, 7, 1]) { var total = price; total += 2; observations.push(total); }",
  "if (observations.length) { var first = observations[0]; observations.push(first); }",
  "try { var last = observations.pop(); observations.push(last); } finally { observations.push(0); }",
  "return observations.join(',')})();"
].join("\n");
const trusted=verify({"fixture.js":fixture},"fixture.js","javascript");
const expected=fixture.replace("var total","let total").replace("var first","const first").replace("var last","const last");
assert.equal(trusted.refactoredCode,expected);
assert.equal(trusted.verification?.decision,"eligible-for-review");
for(const program of [fixture,expected]){
  assert.equal(runInNewContext(program,{}, {timeout:1000}),"11,9,3,11,0");
}
console.log("Trusted declaration fixture matched before and after.");

