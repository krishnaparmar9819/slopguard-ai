import type {AuditResult,SupportedLanguage} from "@/types/audit";
import {fixEvidence} from "@/lib/fixEvidence";

// Exact source from the internal parameter-number and frozen unsafe-eval controls.
export const JUDGE_DEMOS:{label:string;code:string;language:SupportedLanguage}[]=[
 {label:"Safe fix demo",code:"export function twice(value:number){return value! * 2}",language:"typescript"},
 {label:"Unsafe negative control",code:"export function run(){ eval('2+3'); }",language:"typescript"},
];
export function hasUnsavedCode(files:Record<string,string>,original:Record<string,string>){
 return Object.keys(files).length!==Object.keys(original).length||Object.keys(files).some(n=>files[n]!==original[n]);
}
export function verificationBadge(result:AuditResult,edited=false){
 const v=result.verification;
 if(!v||edited)return null;
 if(fixEvidence(v).eligible){
  if(result.mode==="ai"||result.mode==="combined")return "AI-Assisted Verified";
  if(result.mode==="static")return "Safe Deterministic Fix";
  return null;
 }
 if(v.changed&&(v.status==="FAILED"||v.syntax==="FAILED"||v.types==="FAILED"||v.introduced.length))return "Rejected";
 if(v.decision==="manual-review-required")return "Withheld";
 return null;
}
export function fixSafetySummary(result:AuditResult,edited=false){
 const v=result.verification;
 if(edited)return {title:"Why this fix is blocked",detail:"The draft changed after verification. Verify this exact revision before applying."};
 if(!v)return {title:"Why this fix is blocked",detail:"No verification evidence is available. Verify this revision before applying."};
 const eligible=fixEvidence(v).eligible;
 const compiler=v.compilerDiagnostics===undefined?"Compiler diagnostic count unavailable":`${v.compilerDiagnostics} compiler diagnostics`;
 const cross=v.downstreamRegressions===undefined?"Cross-file regressions not measured":`${v.downstreamRegressions} new downstream diagnostics in analyzed files`;
 const reason=v.warning||v.introduced[0]||v.unknown?.[0]||(!eligible?fixEvidence(v).detail:"Explicit approval is still required.");
 return {title:eligible?"Why this fix passes static safety checks":"Why this fix is blocked",
  detail:`Syntax ${v.syntax}; types ${v.types}. ${compiler}; ${cross}. ${v.resolved.length} resolved, ${v.remaining.length} remaining, ${v.introduced.length} new findings. ${reason} Runtime tests: ${v.tests}; static checks do not prove arbitrary behavior or unchecked dependencies.`};
}
