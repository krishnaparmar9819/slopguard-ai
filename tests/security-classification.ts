import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import matrix from "../docs/matrix-freeze.json";
import type {SupportedLanguage} from "../types/audit";

const rules = new Set(["dynamic-eval","literal-secret","dom-html","http-url",
  "unsafe-deserialization","shell-command","tls-disabled"]);
let tp=0, fp=0, tn=0, fn=0, labelled=0, limited=0;
const counts=new Map<string,number>();
for(const {ext,language,code,rule,badCase} of matrix.cases){
  if(!rules.has(rule))continue;
  const file="input."+ext;
  const result=verify({[file]:code},file,language as SupportedLanguage);
  const hit=result.issues.find(i=>i.rule===rule&&i.category==="Security");
  if(hit){
    const key=hit.classification+" / "+hit.severity;
    counts.set(key,(counts.get(key)??0)+1);
    assert.equal(hit.severity,rule==="http-url"?"medium":"high");
    if(badCase)tp++;else fp++;
    if(hit.classification==="CONFIRMED PATTERN"||hit.classification==="UNCERTAIN")labelled++;
  }else if(badCase)fn++;else tn++;
  if(result.incomplete){
    limited++;
    assert.equal(result.craftGrade,"Unrated");
    assert.equal(result.coverage,"PARTIAL");
    if(!result.issues.length)assert.match(result.verdictTitle,/Partial analysis/);
  }
}
console.log({tp,fp,tn,fn,labelled,limited,counts});
assert.equal(labelled,tp+fp);
assert.deepEqual([tp,fp,tn,fn],[104,0,128,24]);
const flow=verify({"demo.js":"// @flow\nexport function inc(n: number): number {return n+1}"},"demo.js","javascript");
assert.equal(flow.coverage,"UNSUPPORTED");
assert.equal(flow.verification?.status,"UNSUPPORTED");
assert.equal(flow.craftGrade,"Unrated");
