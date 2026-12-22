import type { AuditResult, SupportedLanguage, AuditIssue } from "@/types/audit";
import { diagnose, type Sources } from "./compiler";
import { demoAudit } from "./scanner";
import { grade, score } from "./score";
import { redact } from "../privacy";

function analyze(files:Sources,file:string,language:SupportedLanguage,extra:AuditIssue[]=[]){
  const source=files[file],lines=source.split("\n");
  const base=demoAudit(source,language);
  const checks=diagnose(files,file);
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
  const slopScore=score(issues);
  const metric=(match:(i:AuditIssue)=>boolean)=>Math.max(0,100-issues.filter(match).reduce((n,i)=>n+(i.points??0),0));
  const quality={
    Readability:metric(i=>i.category==="Dead Code"||i.rule==="long-line"),
    Maintainability:metric(i=>i.category==="Over-Engineering"||i.category==="Dead Code"),
    Reliability:metric(i=>["Error Handling","Security","Hallucination"].includes(i.category)),
    Performance:metric(i=>i.category==="Performance"),
    "Type safety":metric(i=>i.rule==="explicit-any"||!!i.rule?.startsWith("TS")),
    Complexity:metric(i=>i.category==="Over-Engineering")
  };
  return {...base,dependents:checks.dependents??[],imports:checks.imports,issues,slopScore,craftGrade:grade(slopScore),quality,
    metrics:{readability:quality.Readability,maintainability:quality.Maintainability,security:metric(i=>i.category==="Security"),idiomaticCraft:quality.Complexity},
    verdictTitle:issues[0]?.title??"No matching findings",
    summary:issues.length+" findings in "+file+". Static checks cannot establish runtime correctness."};
}

export function verify(files:Sources,file:string,language:SupportedLanguage,proposal?:string,ai?:AuditResult,mode="static"):AuditResult{
  const {dependents,...original}=analyze(files,file,language,mode==="combined"?ai?.issues:[]);
  const manual=original.issues.find(i=>[
    "dynamic-eval","dynamic-function","sql-interpolation","debug-log","debug-print",
    "dom-html","react-html","unfinished-comment","empty-catch","bare-except",
  ].includes(i.rule??"") || i.source==="TypeScript syntax" || i.source==="Lezer parser" ||
    (i.source==="TypeScript compiler"&&i.severity==="high"));
  const auto=proposal===undefined&&!ai;
  const candidate=proposal??ai?.refactoredCode??(manual?files[file]:original.refactoredCode);
  const changed=candidate!==files[file];
  const after=changed||ai?analyze({...files,[file]:candidate},file,language):{...original,dependents};
  const prior=[...dependents];
  const regressions=after.dependents.filter(message=>{
    const index=prior.indexOf(message);
    if(index<0)return true;
    prior.splice(index,1);
    return false;
  });
  const remaining:string[]=[],resolved:string[]=[];
  const unmatched=[...after.issues];
  for(const i of original.issues){
    const at=unmatched.findIndex(j=>j.rule===i.rule&&j.title===i.title);
    if(at<0){if(i.source!=="AI suggested")resolved.push(i.title)}
    else{remaining.push(i.title);unmatched.splice(at,1)}
  }
  const syntax=after.issues.some(i=>/syntax|parser/.test(i.source??""))?"FAILED":"PASSED";
  const types=language==="python"?"UNSUPPORTED":regressions.length||after.issues.some(i=>i.source==="TypeScript compiler"&&i.severity==="high")?"FAILED":
    after.issues.some(i=>i.source==="Unverified import")?"PARTIALLY VERIFIED":"PASSED";
  const stripped=candidate.replace(/^\s*(?:\/\/|#).*$/gm,"").trim();
  const warning=auto&&manual?"Manual review required. "+manual.fixSuggestion:
    auto&&!changed&&original.issues.length?"No safe automatic revision. "+original.issues[0].fixSuggestion:
    changed&&/@ts-(?:nocheck|ignore|expect-error)\b/.test(candidate)?"Review compiler suppressions before applying.":
    changed&&language==="python"?"Python types are unsupported. Test this revision independently.":
    !stripped||stripped.length<files[file].trim().length*.45||/disabled|Bind SQL|Supply credentials/.test(candidate)
    ?"Potential functionality loss. Review removed or disabled behavior.":"";
  const status=warning||syntax==="FAILED"||types==="FAILED"||unmatched.some(i=>i.severity==="high"||i.source==="Unverified import"||i.source==="TypeScript compiler")?"FAILED":
    candidate===files[file]?"NOT RUN":"PARTIALLY VERIFIED";
  return {...original,mode,isDemoResult:!ai,refactoredCode:candidate,
    summary:ai?ai.summary:original.summary,
    verification:{status,score:after.slopScore,syntax,types,tests:"NOT RUN",warning,resolved,remaining,
      introduced:[...regressions,...unmatched.map(i=>i.title)]}};
}
