import {frameworkFormat} from "../source-format";
import type { AuditResult, SupportedLanguage, AuditIssue } from "@/types/audit";
import { diagnose, type Sources, type ReviewContext } from "./compiler";
import { demoAudit, parserFor } from "./scanner";
import { rating } from "./score";
import { redact } from "../privacy";
import {collectionFix,checkCollectionFix} from "./python-fix";
import {createHash} from "node:crypto";
import {fixEvidence} from "../fixEvidence";

function analyze(files:Sources,file:string,language:SupportedLanguage,extra:AuditIssue[]=[],propose=true,context?:ReviewContext){
  const source=files[file],lines=source.split("\n");
  const base=demoAudit(source,language,propose);
  const checks=diagnose(files,file,context);
  const seen=new Set<string>();
  const issues:AuditIssue[]=[];
  for(const i of [...checks.issues,...base.issues,...extra]){
    const line=i.line??Number(i.lineHint.match(/\d+/)?.[0]??1);
    const key=[i.rule??i.title,line,i.column].join("-");
    if(seen.has(key))continue;
    seen.add(key);
    issues.push({...i,file,line,endLine:i.endLine??line,source:i.source??"Deterministic rule",
      excerpt:redact(lines[line-1]??"").slice(0,160)});
  }
  const rated=rating(issues,language==="python");
  const limited=rated.incomplete;
  const suggestions=checks.suggestions||(language==="python"?
    "# pytest review plan\n# Compare normal, empty and boundary inputs with the original implementation.\n# Verify invalid inputs against the documented exception contract.":
    "// Regression plan\n// Compare normal, empty and boundary inputs with the original implementation.\n// Check invalid inputs against the documented error contract.");
  return {...base,observations:[...(checks.observations??[]),...(
      lines.some(l=>l.length>110&&[...l].length>110&&!/^\s*(?:\/\/|# )/.test(l))
      ?["Formatting note · Lines over 110 characters may be harder to read. Code width alone carries no defect points."]:[])],
    modules:checks.modules,pythonParsers:checks.pythonParsers,suggestions,alternative:checks.alternative,strategy:checks.strategy,
    dependents:checks.dependents??[],dependencyGaps:checks.dependencyGaps??[],imports:checks.imports,...rated,
    verdictTitle:issues[0]?.title??(limited?"Partial analysis · no matching findings":"No matching findings"),
    summary:issues.length+(issues.length===1?" finding in ":" findings in ")+file+
      (limited?" Coverage is limited.":".")+" Static checks cannot establish runtime correctness."};
}

export function verify(files:Sources,file:string,language:SupportedLanguage,proposal?:string,ai?:AuditResult,mode="static",context?:ReviewContext):AuditResult{
  const framework=frameworkFormat(file);
  if(framework){
    const original=demoAudit("",language,false);
    return {...original,incomplete:true,coverage:"UNSUPPORTED",verdictTitle:framework+" syntax is unsupported",summary:"Use the "+framework+" parser for this source format.",refactoredCode:files[file],verification:{status:"UNSUPPORTED",decision:"manual-review-required",score:0,syntax:"UNSUPPORTED",types:"UNSUPPORTED",tests:"NOT RUN",warning:framework+" parser unavailable.",resolved:[],remaining:[],introduced:[]}};
  }
  const auto=proposal===undefined&&!ai;
  const {dependents,dependencyGaps,alternative,strategy,...original}=analyze(files,file,language,mode==="combined"?ai?.issues:[],true,context);
  if(original.issues.some(i=>i.rule==="flow-unsupported"))return {...original,refactoredCode:files[file],verification:{status:"UNSUPPORTED",decision:"manual-review-required",score:original.slopScore,syntax:"UNSUPPORTED",types:"UNSUPPORTED",tests:"NOT RUN",warning:"Flow requires its own checker.",resolved:[],remaining:original.issues.map(i=>i.title),unknown:[],introduced:[],evidence:[],attempts:[]}};
  const manual=original.issues.find(i=>[
    "dynamic-eval","dynamic-function","sql-interpolation","debug-log","debug-print",
    "dom-html","react-html","unfinished-comment","empty-catch","bare-except","render-update","duplicate-body","effect-dependencies",
  ].includes(i.rule??"") || (language==="react"&&i.rule==="literal-secret") || i.category==="Syntax error" ||
    (i.source==="TypeScript compiler"&&i.severity==="high"));
  const source=files[file];
  const pythonDraft=language==="python"&&!manual&&Object.keys(files).length===1&&
    original.issues.length===1&&original.issues[0].rule==="mutable-default"?collectionFix(source):undefined;
  const candidates=new Map<string,string>();
  if(!auto)candidates.set(proposal??ai!.refactoredCode,proposal!==undefined?"Manual draft":"AI draft");
  else{
    // Comment reflow has no executable change for the verifier to assess.
    const formattingOnly=original.issues.length>0&&original.issues.every(i=>i.rule==="long-line");
    if(pythonDraft)candidates.set(pythonDraft,"Isolate omitted defaults and preserve explicit arguments");
    else if(!formattingOnly&&!manual&&(!original.incomplete||language==='python')&&original.refactoredCode!==source)candidates.set(original.refactoredCode,"Syntax-aware rewrite");
    if(alternative&&alternative!==source&&!candidates.has(alternative))candidates.set(alternative,strategy??"Local correction");
    if(!candidates.size)candidates.set(source,"Preserve original");
  }
  const attempts:NonNullable<NonNullable<AuditResult["verification"]>["attempts"]>=[];
  function assess(candidate:string){
  const changed=candidate!==files[file];
  const after=changed||ai?analyze({...files,[file]:candidate},file,language,[],false,context):{...original,dependents,dependencyGaps};
  const prior=[...dependents];
  const regressions=after.dependents.filter(message=>{
    const index=prior.indexOf(message);
    if(index<0)return true;
    prior.splice(index,1);
    return false;
  });
  const remaining:string[]=[],resolved:string[]=[];
  const key=(i:AuditIssue)=>JSON.stringify([i.rule,i.title]);
  const counts=new Map<string,number>();
  for(const i of after.issues)counts.set(key(i),(counts.get(key(i))??0)+1);
  for(const i of original.issues){
    const n=counts.get(key(i))??0;
    if(!n){if(i.source!=="AI suggested")resolved.push(i.title)}
    else{remaining.push(i.title);counts.set(key(i),n-1)}
  }
  const unmatched=after.issues.filter(i=>{
    const n=counts.get(key(i))??0;
    if(!n)return false;
    counts.set(key(i),n-1);
    return true;
  });
  const syntax=after.issues.some(i=>/syntax|parser/.test(i.source??""))?"FAILED":"PASSED";
  const pythonTypes=pythonDraft===candidate&&syntax==="PASSED"?checkCollectionFix(source,candidate):"UNSUPPORTED";
  const types=language==="python"?pythonTypes:regressions.length||after.issues.some(i=>i.source==="TypeScript compiler"&&i.severity==="high")?"FAILED":
    after.dependencyGaps.length||after.issues.some(i=>i.source==="Unverified import"||i.classification==="MISSING TYPE INFORMATION")?"PARTIALLY VERIFIED":"PASSED";
  // Only a regenerated local candidate can reach application. Arbitrary edits
  // may change signatures, calculations or side effects despite identical types.
  const generated=!manual&&!original.incomplete?original.refactoredCode:undefined;
  const trustedEdit=candidate===alternative||candidate===generated||(candidate===pythonDraft&&pythonTypes==="PASSED")||
    (!!generated&&generated.startsWith("// SlopGuard: ")&&candidate===generated.slice(generated.indexOf("\n")+1));
  const tokens=(body:string)=>{
    const list:string[]=[];
    parserFor(body,language).parse(body).iterate({enter(n){
      if(/Comment/.test(n.name))return false;
      if(!n.node.firstChild&&n.to>n.from)list.push(n.name+":"+body.slice(n.from,n.to));
    }});
    return JSON.stringify(list);
  };
  const equivalent=changed&&tokens(source)===tokens(candidate);
  const unknown=after.issues.filter(i=>i.source==="Unverified import"||i.classification==="MISSING TYPE INFORMATION").map(i=>i.title);
  unknown.push(...after.dependencyGaps);
  const warning=auto&&!changed&&manual?"Manual review required. "+manual.fixSuggestion:
    auto&&!changed&&original.issues.length?"No safe automatic revision. "+original.issues[0].fixSuggestion:
    changed&&candidate.length>20000?"The draft exceeds the editor limit.":
    changed&&/@ts-(?:nocheck|ignore|expect-error)\b/.test(candidate)?"Review compiler suppressions before applying.":
    changed&&language==="python"&&pythonTypes!=="PASSED"?"Manual review required. Python type checking did not pass. Confirm element types and explicit None semantics before using this draft.":
    changed&&unknown.length?"Resolve missing imports or declarations and check the draft again.":
    changed&&ai&&redact(source)!==source?"Sensitive material was masked. Reconcile the original locally before applying.":
    changed&&syntax==="PASSED"&&types==="PASSED"&&!resolved.length?"This change did not resolve a measured finding.":
    changed&&!trustedEdit?"Manual review required. Cannot establish that the edit preserves the original interface, calculations, returns and side effects.":"";
  const status=syntax==="FAILED"||types==="FAILED"||unmatched.length?"FAILED":
    equivalent||!changed?"NOT RUN":language==="python"&&pythonTypes!=="PASSED"?"UNSUPPORTED":warning?"FAILED":"PARTIALLY VERIFIED";
  const decision:NonNullable<AuditResult["verification"]>["decision"]=status==="PARTIALLY VERIFIED"
    ?"eligible-for-review":(changed||original.issues.length)?"manual-review-required":"no-change";
  return {...original,mode,isDemoResult:!ai,refactoredCode:candidate,
    summary:original.summary,
    verification:{status,decision,changed,candidateId:createHash("sha256").update(JSON.stringify([files,file,candidate])).digest("hex"),typeChecker:pythonTypes==="PASSED"?"mypy --strict (generated Python 3.11 draft)":language==="python"?undefined:"TypeScript",
      compilerDiagnostics:language==="python"?(pythonTypes==="PASSED"?0:undefined):after.issues.filter(i=>i.rule&&/^TS\d+$/.test(i.rule)).length,
      downstreamRegressions:language==="python"&&pythonTypes!=="PASSED"?undefined:regressions.length,
      score:after.slopScore,syntax,types:equivalent&&types==="PASSED"?"NOT RUN":types,tests:"NOT RUN",warning:equivalent?"Only formatting or comments changed. Review manually.":warning,resolved,remaining,unknown,
      evidence:after.issues.slice(0,20).map(i=>i.lineHint+" · "+i.rule+" · "+i.title),
      introduced:[...regressions,...unmatched.map(i=>i.title)]}};
  }
  let selected:ReturnType<typeof assess>|undefined;
  const rank=(r:ReturnType<typeof assess>)=>{
    const v=r.verification;
    return [fixEvidence(v).eligible?0:1,v.introduced.length,v.syntax==="PASSED"?0:1,
      v.types==="PASSED"?0:1,v.remaining.length];
  };
  const better=(a:ReturnType<typeof assess>,b:ReturnType<typeof assess>)=>{
    const x=rank(a),y=rank(b);
    for(let n=0;n<x.length;n++)if(x[n]!==y[n])return x[n]<y[n];
    return false;
  };
  for(const [text,label] of [...candidates].slice(0,3)){
    const checked=assess(text);
    const v=checked.verification;
    const reason=v.introduced[0]||v.warning|| (v.status==="FAILED"?v.evidence[0]:"")||
      (v.status==="NOT RUN"?"No change needed.":"Review this revision before applying.");
    attempts.push({number:attempts.length+1,candidateId:v.candidateId,strategy:label,outcome:v.status,
      eligible:fixEvidence(v).eligible,syntax:v.syntax,types:v.types,resolved:v.resolved.length,
      remaining:v.remaining.length,introduced:v.introduced.length,reason});
    if(!selected||better(checked,selected))selected=checked;
    if(fixEvidence(v).eligible)break;
  }
  const result=selected!;
  return {...result,verification:{...result.verification,attempts}};
}

export function verifyProject(files:Sources,signal?:AbortSignal,onReport?:(report:AuditResult)=>void){
  const context:ReviewContext={files};
  const results:Record<string,AuditResult>={};
  const deadline=Date.now()+20000;
  for(const file of Object.keys(files)){
    if(signal?.aborted||Date.now()>deadline)throw Error("Review interrupted");
    const lang=file.endsWith(".py")?"python":file.endsWith("x")?"react":file.endsWith(".js")?"javascript":"typescript";
    results[file]=verify(files,file,lang,undefined,undefined,"static",context);
    onReport?.(results[file]);
  }
  return results;
}
