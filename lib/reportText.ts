import type {AuditResult} from "@/types/audit";
import {penalties,scoreLabel,scoringExplanation} from "./analysis/score";
import {redact} from "./privacy";
import {fixEvidence} from "./fixEvidence";

export function reportText(result:AuditResult,json=false){
 const safe={...result,quality:undefined,metrics:undefined,penalties:Object.fromEntries(penalties(result.issues)),scoreLabel:scoreLabel(result),suggestions:undefined,refactoredCode:undefined,issues:result.issues.map(({rule,line,category,severity,classification,source,points})=>({rule,line,category,severity,classification,source,points})),
 verification:result.verification&&{...result.verification,unknown:undefined,evidence:undefined,attempts:undefined,warning:result.verification.warning?"Manual review required":"",resolved:result.verification.resolved.length,remaining:result.verification.remaining.length,introduced:result.verification.introduced.length},
 summary:undefined,verdictTitle:undefined,modules:undefined,imports:undefined,files:result.files?.map(redact),
 fixEvidence:fixEvidence(result.verification),
 limitations:"Last analyzed revision only. External packages unverified.",
 scoring:scoringExplanation};
 if(json)return JSON.stringify({product:"SlopGuard AI",...safe},null,2);
 return ["# SlopGuard AI",result.analyzedAt,result.mode,result.language,safe.files?.join(", "),
 "Score "+result.slopScore+" / 100 · "+safe.scoreLabel,safe.scoring,
 "Coverage · "+(result.coverage??"Unknown"),
 ...safe.issues.map(i=>"- Line "+i.line+" · "+i.severity+" · "+i.category+" · "+(i.classification??"Unverified")+" · "+(i.rule??i.source)+" +"+i.points),
 ...(result.pythonParsers?["Python parsers · "+JSON.stringify(result.pythonParsers)]:[]),
 "## SlopGuard Verify",safe.fixEvidence.label,safe.fixEvidence.detail,JSON.stringify(safe.verification,null,2),safe.limitations].join("\n\n");
}
