import rows from "./master-cases.json";
import {verify} from "../lib/analysis/engine";
import {writeFileSync} from "node:fs";
import type {SupportedLanguage} from "../types/audit";

const targets:Record<string,string[]>={
 api:["TS2339","TS2551","python-api"],arguments:["TS2345","TS2554","TS2769","argument-type"],
 type:["TS2322","TS2345","TS2741","TS2416","TS2362","TS2365","assignment-type","return-type","argument-type"],
 import:["TS2305","TS2307","TS2724","TS2614","TS1192"],async:["unhandled-fetch","async-foreach","fetch-policy"],
 react:["effect-cleanup","effect-dependencies","render-update"],resource:["resource-open"],logic:["loop-bound"],
 duplicate:["duplicate-body"],python:["bare-except","mutable-default","assignment-type","argument-type","return-type","python-api","suppressed-error"]
};
const groups=new Map<string,number[]>();
let edits=0,passed=0,checks=0,correct=0,unsupported=0;
const times:number[]=[],lines:string[]=[];
for(const [lang,source,label,extra,draft] of rows as [SupportedLanguage,string,string,Record<string,string>?,string?][]){
 const file="entry."+({typescript:"ts",javascript:"js",react:"tsx",python:"py"})[lang];
 const start=performance.now();
 const r=verify({...extra,[file]:source},file,lang,draft);
 times.push(performance.now()-start);
 const v=r.verification!;
 const eligible=v.status==="PARTIALLY VERIFIED"&&v.syntax==="PASSED"&&v.types==="PASSED"&&!v.introduced.length&&v.resolved.length>0;
 if(v.types==="UNSUPPORTED")unsupported++;
 let outcome:string;
 if(draft!==undefined){
  checks++;
  outcome=eligible===(label==="verify-allow")?"PASS":"FAIL";
  if(outcome==="PASS")correct++;
 }else{
  if(r.refactoredCode!==source){edits++;if(eligible)passed++}
  const hit=r.issues.some(i=>label==="syntax"?/syntax|parser/.test(i.source??""):targets[label]?.includes(i.rule??""));
  const index=label==="clean"?(r.issues.length?2:1):hit?0:3;
  outcome=["TP","TN","FP","FN"][index];
  for(const group of ["All","language "+lang,"target "+label]){
   const counts=groups.get(group)??[0,0,0,0];counts[index]++;groups.set(group,counts);
  }
 }
 lines.push([times.length,lang,label,r.issues.map(i=>i.rule).join(", ")||"none",outcome,v.status].join(" | "));
}
const ratio=(n:number,d:number)=>d?(n/d).toFixed(4):"—";
const summary=Array.from(groups,([name,[a,b,c,d]])=>[name,a,b,c,d,ratio(a,a+c),ratio(a,a+d),ratio(2*a,2*a+c+d)].join(" | "));
times.sort((a,b)=>a-b);
const report=["# First internal holdout · 23 December 2026","","Frozen analyzer d5ad600. Internal QA reviewer inherited conversation context and did not inspect implementation. All 68 rows and matcher committed before measurement. No subsequent tuning. Category targets in tests/holdout.ts. Any finding flags a clean control. Defects require a matching category. Unrelated findings do not count as hits. Category slices lack paired negatives. Read precision across all cases. Six draft checks excluded from detection.","","Group | TP | TN | FP | FN | Precision | Recall | F1","---|---|---|---|---|---|---|---",...summary,"",
 "Strict eligible automatic changes "+passed+"/"+edits+" generated on 62 cases. Draft decisions "+correct+"/"+checks+" matched. Unsupported type checks "+unsupported+"/68. Median "+((times[33]+times[34])/2).toFixed(2)+" ms, P95 "+times[64].toFixed(2)+" ms across 68 serial reviews, including cold start.",
 "","ID | Language | Expected | Rules | Outcome | Revision","---|---|---|---|---|---",...lines,""].join("\n");
if(process.argv[2])writeFileSync(process.argv[2],report,{flag:"wx"});
console.log(report.split("ID |")[0]);
