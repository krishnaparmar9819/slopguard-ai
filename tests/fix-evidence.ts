import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import {fixEvidence} from "../lib/fixEvidence";
import {reportText} from "../lib/reportText";

const check=(code:string,draft?:string)=>verify({"a.ts":code},"a.ts","typescript",draft);
const accepted=check("function sample(){var count=1;return count} export {sample}");
const v=accepted.verification!;
assert.equal(fixEvidence(v).eligible,true);
assert.equal(v.tests,"NOT RUN");
assert.equal(v.compilerDiagnostics,0);
assert.equal(fixEvidence(v,true).eligible,false);
assert.equal(fixEvidence(v,true).label,"Unverified edit");
assert.equal(fixEvidence({...v,tests:"FAILED"}).eligible,false);
assert.equal(fixEvidence().eligible,false);
const downstream=verify({"a.ts":"export function f(n:number){return n}",
 "b.ts":"import {f} from './a'; export const x=f(1)"},"a.ts","typescript",
 "export function f(n:string){return n}");
assert.equal(downstream.verification?.downstreamRegressions,1);
const cases=[
 [accepted,"Static checks passed"],
 [downstream,"Static checks failed"],
 [check("var x=1","const x=;"),"Static checks failed"],
 [check("var x=1","const x:string=1"),"Static checks failed"],
 [check("var x=1","const x=2"),"Unverified · review required"],
 [check("var x=1","import {x} from 'missing-lib'; export {x}"),"Static checks failed"],
 [check("console.log(1)"),"No fix proposed"],
 [verify({"a.py":"def foo(items=[]): return items"},"a.py","python"),"Unverified · types unsupported"],
 [verify({"a.js":"// @flow\nexport const a:number=1"},"a.js","javascript"),"Unsupported analysis"]
] as const;
for(const [result,label] of cases){
 const evidence=fixEvidence(result.verification);
 assert.equal(evidence.label,label);
 assert.equal(evidence.eligible,result===accepted);
 assert.match(evidence.detail,/Behavior unverified/);
 assert.doesNotMatch(JSON.stringify(evidence),/%/);
 assert.deepEqual(JSON.parse(reportText(result,true)).fixEvidence,evidence);
 assert(reportText(result).includes(label));
}
console.log("9 verification and export workflows, edit invalidation and missing evidence checks passed");
