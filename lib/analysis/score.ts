import type { AuditIssue, CraftGrade, AuditResult } from "@/types/audit";
export function grade(score: number): CraftGrade {
  if (!Number.isInteger(score) || score > 100 || score <= 0) return "Unrated";
  if (score <= 15) return "S";
  if (score <= 30) return "A";
  if (score <= 50) return "B";
  if (score <= 75) return "C";
  return "D";
}


export function securityPolicy(issue:AuditIssue){
  return issue.rule==="fetch-policy"||issue.rule==="logging-only-catch";
}

export const weights={high:24,medium:12,low:5};
const floors={high:8,medium:4,low:1};
export function score(issues: AuditIssue[]) {
  const counts = new Map<string, number>();
  let total = 0;
  for (const issue of [...issues].sort((a,b)=>weights[b.severity]-weights[a.severity])) {
    if (limitedEvidence(issue)) { issue.points=0; continue; }
    const key = issue.rule ?? issue.title;
    const n = (counts.get(key) ?? 0) + 1;
    counts.set(key,n);
    issue.points=Math.max(floors[issue.severity],Math.round(weights[issue.severity]/n));
    // An unresolved response policy or a logging-only rejection handler
    // prevents an S grade. Charge the floor once per rule, not per repeat.
    if(n===1&&securityPolicy(issue))issue.points=Math.max(issue.points,16);
    total += issue.points;
  }
  return Math.min(100,total);
}

// Confidence concerns the observed construct. Severity describes potential impact.
const confirmedPatterns=new Set(["dynamic-eval","dynamic-function","timer-string","http-url",
  "tls-disabled","unsafe-deserialization","fetch-policy"]);
const highImpact=new Set(["dynamic-eval","dynamic-function","timer-string","tls-disabled",
  "unsafe-deserialization","shell-command","dom-html","react-html","unsafe-html",
  "literal-secret","sql-interpolation"]);

function classify(issue:AuditIssue):AuditIssue {
  if(issue.source==="Unsupported dialect")return {...issue,classification:"UNSUPPORTED"};
  if(issue.category!=="Security")return issue;
  const rule=issue.rule??"";
  const suggested=issue.source==="AI suggested";
  return {...issue,
    severity:suggested?issue.severity:highImpact.has(rule)?"high":"medium",
    classification:!suggested&&confirmedPatterns.has(rule)?"CONFIRMED PATTERN":"UNCERTAIN"};
}

export function penalties(issues:AuditIssue[]){
 const buckets={"Correctness":0,"Security":0,"Maintainability":0,"Performance":0};
 for(const i of issues){
  const group=securityPolicy(i)?"Security":i.category==="Security"||i.category==="Performance"?i.category:
    ["Over-Engineering","Dead Code","Unused import","Unused variable"].includes(i.category)||i.rule==="long-line"?"Maintainability":"Correctness";
  buckets[group]+=i.points??0;
 }
 return Object.entries(buckets);
}

function limitedEvidence(i:AuditIssue){
  return i.category==="Unresolved import" || i.category==="Missing declaration" || i.source==="Unverified import" ||
    ["UNSUPPORTED","MISSING DEPENDENCY","MISSING TYPE INFORMATION"].includes(i.classification??"");
}

export function rating(findings:AuditIssue[],python=false){
  const issues=findings.map(classify);
  const slopScore=score(issues);
  const metric=(match:(i:AuditIssue)=>boolean)=>Math.max(0,100-issues.filter(match).reduce((n,i)=>n+(i.points??0),0));
  const limited=python||issues.some(i=>limitedEvidence(i)||i.category==="Syntax error"||/syntax|parser/.test(i.source??""));
  const coverage:AuditResult["coverage"]=issues.some(i=>i.classification==="UNSUPPORTED")?"UNSUPPORTED":limited?"PARTIAL":"STATIC";
  const quality={
    Readability:metric(i=>i.category==="Dead Code"||i.rule==="long-line"),
    Maintainability:metric(i=>i.category==="Over-Engineering"||i.category==="Dead Code"),
    Reliability:metric(i=>!["Performance","Dead Code","Over-Engineering"].includes(i.category)),
    Performance:metric(i=>i.category==="Performance"),
    "Type safety":metric(i=>i.rule==="explicit-any"||!!i.rule?.startsWith("TS")),
    Complexity:metric(i=>i.category==="Over-Engineering")
  };
  return {issues,slopScore,quality,coverage,incomplete:limited,craftGrade:limited?"Unrated" as const:grade(slopScore),
    metrics:{readability:quality.Readability,maintainability:quality.Maintainability,security:metric(i=>i.category==="Security"||securityPolicy(i)),idiomaticCraft:Math.min(quality.Complexity,quality.Reliability,quality.Performance)},
  };
}

export function scoreLabel(result:Pick<AuditResult,"incomplete"|"coverage"|"craftGrade"|"slopScore">){
  if(result.coverage==="UNSUPPORTED")return "Unsupported";
  if(result.incomplete||result.coverage==="PARTIAL")return "Incomplete";
  return result.slopScore===0?"No scored findings":"Craft Grade "+result.craftGrade;
}

export const scoringExplanation =
  "High +"+weights.high+", medium +"+weights.medium+", low +"+weights.low+". Repeated rules count most severe first. Divide by occurrence, round and apply floors of "+
  [floors.high,floors.medium,floors.low].join("/")+". First fetch-policy or logging-only finding costs at least 16. Missing context adds zero. Total capped at 100. "+
  "Grades S 1?15, A 16?30, B 31?50, C 51?75, D 76?100. Zero and incomplete checks are unrated. Static checks cannot prove correctness.";
