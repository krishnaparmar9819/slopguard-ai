import {writeFileSync} from "node:fs";
import pairs from "./latest.json";
import {verify} from "../lib/analysis/engine";
import type {SupportedLanguage} from "../types/audit";
const semantic=(key:string)=>/^TS(2339|2551)$/.test(key)?"member":key;
const exact=[0,0,0,0],group=[0,0,0,0],times:number[]=[],log:string[]=[];
let extra=0,limited=0;
for(const [ext,good,bad,target,project] of pairs as [string,string,string,string,Record<string,string>?][]){
 const file="sample."+({react:"tsx"}[ext]??ext);
 const lang=({ts:"typescript",js:"javascript",react:"react",py:"python"} as Record<string,SupportedLanguage>)[ext];
 for(const [source,expected] of [[good,""],[bad,target]]){
  const before=performance.now();
  const result=verify({...project,[file]:source},file,lang);
  times.push(performance.now()-before);
  if(result.incomplete)limited++;
  const rules=result.issues.map(i=>i.rule??"unknown");
  const idx=(hit:boolean)=>expected?hit?0:3:rules.length?2:1;
  const i=idx(rules.includes(expected));
  exact[i]++;
  group[idx(rules.some(r=>semantic(r)===semantic(expected)))]++;
  extra+=rules.length-Number(i===0);
  log.push([times.length,lang,expected||"clean",rules.join(", ")||"none",["TP","TN","FP","FN"][i],result.incomplete?"limited":"standard"].join(" | "));
 }
}
times.sort((a,b)=>a-b);
function stats([tp,tn,fp,fn]:number[]){
 return [tp,tn,fp,fn,...[tp/(tp+fp),tp/(tp+fn),2*tp/(2*tp+fp+fn),(tp+tn)/times.length,fp/(tn+fp)].map(v=>v.toFixed(4))].join(" | ");
}
const report=["# Internal paired evaluation","", "23 December 2026. Analyzer frozen at a8a36fc. 32 control and defect pairs. See BENCHMARK_METHODOLOGY.md.","",
 "Match | TP | TN | FP | FN | Precision | Recall | F1 | Accuracy | FPR","---|---|---|---|---|---|---|---|---|---","Exact | "+stats(exact),"Semantic | "+stats(group),"",
 "Median "+((times[31]+times[32])/2).toFixed(2)+" ms. P95 "+times[60].toFixed(2)+" ms. Standard coverage "+(64-limited)+"/64. Limited "+limited+"/64. Additional unmatched findings "+extra+".","","ID | Language | Expected | Reported | Exact | Coverage","---|---|---|---|---|---",...log,""].join("\n");
if(process.argv[2])writeFileSync(process.argv[2],report,{flag:"wx"});
console.log(report.split("ID |")[0]);
