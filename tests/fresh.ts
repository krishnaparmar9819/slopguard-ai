import {verify} from "../lib/analysis/engine";
import {semantic} from "../lib/analysis/category";
import corpus from "./fresh.json";
import type {SupportedLanguage} from "../types/audit";
const times:number[]=[];
let changed=0,accepted=0,unsupported=0,complete=0;
const counts=()=>({tp:0,tn:0,fp:0,fn:0});
const exact=counts(),related=counts();
function metrics(m:ReturnType<typeof counts>){
 const {tp,fp,fn}=m;
 return {...m,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn)};
}
for(const [ext,source,target,project] of corpus as [string,string,string,Record<string,string>?][]){
 const file="entry."+ext;
 const language=({js:"javascript",ts:"typescript",tsx:"react",py:"python"} as Record<string,SupportedLanguage>)[ext];
 const start=performance.now();
 const r=verify({...project,[file]:source},file,language);
 times.push(performance.now()-start);
 const rules=r.issues.map(i=>i.rule??"");
 const v=r.verification!;
 if(v.types==="UNSUPPORTED")unsupported++;
 if(["FAILED","PASSED"].includes(v.types))complete++;
 if(source!==r.refactoredCode){
  changed++;
  if(v.status==="PARTIALLY VERIFIED"&&v.types==="PASSED"&&v.syntax==="PASSED")accepted++;
 }
 for(const m of [exact,related]){
  const normalize=m===exact?(s:string)=>s:semantic;
  const hit=target?rules.some(rule=>normalize(rule)===normalize(target)):rules.length>0;
  if(target)m[hit?"tp":"fn"]++;else m[hit?"fp":"tn"]++;
  if(!!target!==hit&&m===exact)console.log("Exact mismatch",times.length,target,rules);
 }
}
times.sort((a,b)=>a-b);
console.log(JSON.stringify({cases:times.length,exact:metrics(exact),semantic:metrics(related),
 medianMs:(times[times.length/2-1]+times[times.length/2])/2,p95Ms:times[Math.ceil(times.length*.95)-1],
 complete,unsupported,changed,accepted},null,2));
