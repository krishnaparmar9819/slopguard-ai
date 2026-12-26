import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {writeFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {verify} from "../lib/analysis/engine";
import {fixEvidence} from "../lib/fixEvidence";
import {smartFixCases} from "./smart-fix-cases";
import matrix from "../docs/matrix-freeze.json";
import type {SupportedLanguage} from "../types/audit";

async function run(){
 const old=process.env.SMART_FIX_BASELINE?
  (await import(pathToFileURL(process.env.SMART_FIX_BASELINE).href)).verify as typeof verify:undefined;
 const rows=smartFixCases.map(c=>{
  const files={...c.files,[c.file]:c.code};
  const result=verify(files,c.file,c.language,c.candidate);
  const before=old?.(files,c.file,c.language,c.candidate);
  const v=result.verification!;
  assert.equal(fixEvidence(v).eligible,c.eligible,c.id);
  if(c.eligible)assert.equal(v.introduced.length,0,c.id+" introduced findings");
  assert((v.attempts?.length??0)<=3);
  const ids=v.attempts?.map(a=>a.candidateId);
  assert.equal(new Set(ids).size,ids?.length);
  if(c.eligible){
   assert.equal(v.syntax,"PASSED");assert.equal(v.types,"PASSED");assert.equal(v.downstreamRegressions,0);
   assert(v.resolved.length>0);assert.equal(v.tests,"NOT RUN");
   assert.equal(verify({...files,[c.file]:result.refactoredCode},c.file,c.language).refactoredCode,result.refactoredCode);
  }
  return {id:c.id,expectedEligible:c.eligible,beforeEligible:before?fixEvidence(before.verification).eligible:undefined,
   eligible:fixEvidence(v).eligible,status:v.status,introduced:v.introduced.length,reason:v.warning,
   attempts:v.attempts?.length};
 });
 // A rejected external draft may introduce a measured diagnostic. Verify it is
 // reported and blocked, never hide the diagnostic to improve acceptance.
 const blocked=verify({"m.ts":"export function price(value:number){return value * 2}"},"m.ts","typescript",
  "export function price(value:number){return value.missing()}");
 assert.equal(fixEvidence(blocked.verification).eligible,false);
 assert(blocked.verification!.introduced.length>0);
 const trusted="(function(value:number){return value! * 2})(4)";
 const checked=verify({"m.ts":trusted},"m.ts","typescript");assert(fixEvidence(checked.verification).eligible);
 // Execute only this literal repository-authored fixture after transpilation.
 const ts=await import("typescript");
 for(const body of [trusted,checked.refactoredCode]){
  const js=ts.transpileModule(body,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
  assert.equal(runInNewContext(js,{}, {timeout:500}),8);
 }
 const safe=rows.filter(r=>r.expectedEligible);
 const controlRows=old?matrix.cases.filter(c=>c.fix==="safe").map(c=>{
  const name="sample."+c.ext,files={[name]:c.code};
  const before=old(files,name,c.language as SupportedLanguage),after=verify(files,name,c.language as SupportedLanguage);
  const a=fixEvidence(before.verification).eligible,b=fixEvidence(after.verification).eligible;
  assert.equal(b,a,"Existing declaration eligibility changed");
  return {before:a,after:b};
 }):[];
 const summary={scope:"18 internal development cases. Paired replay, not an independent holdout.",cases:rows.length,
  safelyFixable:safe.length,beforeAccepted:old?safe.filter(r=>r.beforeEligible).length:undefined,
  accepted:safe.filter(r=>r.eligible).length,withheldOrRejected:rows.filter(r=>!r.eligible).length,
  introducedOnEligible:rows.filter(r=>r.eligible).reduce((n,r)=>n+r.introduced,0),
  intentionallyUnsafeDraftsBlocked:1,unsafeDraftIntroduced:blocked.verification!.introduced.length,
  trustedBehaviorFixtures:1,existingDeclarationControls:{cases:controlRows.length,
   before:controlRows.filter(c=>c.before).length,after:controlRows.filter(c=>c.after).length},rows};
 if(process.env.SMART_FIX_RESULTS)writeFileSync(process.env.SMART_FIX_RESULTS,JSON.stringify(summary,null,2));
 console.log(JSON.stringify(summary,null,2));
}
void run();
