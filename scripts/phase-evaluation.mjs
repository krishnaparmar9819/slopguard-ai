import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
const [mode,input,output]=process.argv.slice(2);
const hash=s=>createHash("sha256").update(s).digest("hex");
const save=(p,obj)=>fs.writeFileSync(p,JSON.stringify(obj,null,2)+"\n",{flag:"wx"});
const read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
function fingerprints(){
 return Object.fromEntries([...fs.readdirSync("lib/analysis").map(x=>"lib/analysis/"+x),"lib/privacy.ts","types/audit.ts","package-lock.json","scripts/phase-evaluation.mjs"].map(p=>[p,hash(fs.readFileSync(p))]));
}
function metric(rows){
 const [tp,fp,tn,fn]=["TP","FP","TN","FN"].map(x=>rows.filter(r=>r.outcome===x).length);
 const n=tp+fp+tn+fn;
 const ratio=(a,b)=>b?a/b:null;
 function wilson(a,b){
  if(!b)return null;
  const p=a/b,z=1.96,x=p+z*z/(2*b),delta=z*Math.sqrt((p*(1-p)+z*z/(4*b))/b);
  return [Math.max(0,(x-delta)/(1+z*z/b)),Math.min(1,(x+delta)/(1+z*z/b))];
 }
 return {n,tp,fp,tn,fn,unsupported:rows.filter(r=>r.unsupported).length,missing:rows.length-n,precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn),accuracy:ratio(tp+tn,n),specificity:ratio(tn,tn+fp),fpr:ratio(fp,fp+tn),fnr:ratio(fn,tp+fn),...(mode==="score"?{wilson95:{precision:wilson(tp,tp+fp),recall:wilson(tp,tp+fn),accuracy:wilson(tp+tn,n)}}:{})};
}
function summarize(rows){
 const group=k=>Object.fromEntries([...new Set(rows.map(x=>x[k]))].map(v=>[v,metric(rows.filter(x=>x[k]===v))]));
 return {overall:metric(rows),languages:group("language"),categories:group("category"),rows};
}
const historical=read("docs/external-benchmark-data.json");
const rules={D01:["dom-html",0],D02:["unhandled-fetch",0],D03:["unsafe-json",0],D04:["Security",2],D05:["Security",5],D06:["Security",0],C01:["TS6133",0],C02:["empty-catch",2],C03:["scored"],C04:["scored"],C05:["scored"],C06:["scored"]};
function match(issues,item){
 const [key,margin]=rules[item.id];
 return issues.some(i=>key==="scored"?(i.points??0)>0:(key==="Security"?i.category===key:i.rule===key)&&Math.abs(i.line-item.line)<=margin);
}
function outcome(label,prediction){return prediction?label?"TP":"FP":label?"FN":"TN"}
if(mode==="replay"){
 const analyzer=fingerprints();
 const {verify}=await tsImport("../lib/analysis/engine.ts",import.meta.url);
 const rows=[];
 for(const r of historical.results.filter(r=>r.label)){
  const items=historical.groundTruth.cases.filter(c=>c.repo===r.repo);
  for(const c of items){
   assert.equal(c.sha256,r.sha256);
   assert.equal(c.outcome,outcome(c.expectedDefect,match(r.findings,c)));
  }
  assert.match(r.url,/^https:\/\/raw\.githubusercontent\.com\/[\w.-]+\/[\w.-]+\/[0-9a-f]{40}\//);
  let code,reason;
  try{
   const res=await fetch(r.url,{signal:AbortSignal.timeout(15000),redirect:"error"});
   if(!res.ok)throw Error("HTTP "+res.status);
   code=await res.text();
   if(hash(code)!==r.sha256)throw Error("source digest mismatch");
  }catch(e){reason=e.message;}
  const scan=reason?null:verify({[r.path]:code},r.path,r.language);
  for(const c of items)rows.push({id:c.id,repo:r.repo,language:r.language,category:rules[c.id][0],sha256:r.sha256,previous:c.outcome,outcome:scan?outcome(c.expectedDefect,match(scan.issues,c)):null,unsupported:scan?.verification?.types==="UNSUPPORTED",reason});
 }
 assert.equal(rows.length,12);
 assert.deepEqual(fingerprints(),analyzer);
 const report={type:"Retrospective internal labels",analyzer,previous:historical.groundTruth.metrics,...summarize(rows)};
 save(input,report);console.log(report.overall,rows.map(x=>x.id+" "+(x.outcome||x.reason)));
}
if(mode==="freeze"){
 const cases=read(input),seen=new Set(),groups=new Map(),prior=[];
 const older=new Set(historical.results.flatMap(r=>[r.repo.toLowerCase(),r.sha256]));
 for(const item of cases){
  for(const k of ["id","language","source","license","provenance","category","group","repository","split","reviewer","code"])assert(typeof item[k]==="string"&&item[k].trim());
  assert(["javascript","typescript","python","react"].includes(item.language));
  assert(["development","validation","held-out"].includes(item.split));
  assert.equal(typeof item.label,"boolean");
  assert(item.code.length<=20000&&!seen.has(item.id));
  seen.add(item.id);
  item.sha256=hash(item.code);
  if(item.split==="held-out"){
   assert(item.reviewed===true&&item.eligible===true);
   assert(!older.has(item.repository.toLowerCase())&&!older.has(item.sha256),"Known retrospective overlap");
  }
  for(const key of ["repo:"+item.repository.toLowerCase(),"group:"+item.group]){
   assert(!groups.has(key)||groups.get(key)===item.split,"Cross-split family");
   groups.set(key,item.split);
  }
  const tokens=item.code.match(/\w+|[^\s\w]/g)??[];
  const grams=new Set(tokens.map((_,i)=>tokens.slice(i,i+4).join(" ")));
  for(const p of prior){
   let shared=0;
   for(const token of grams)if(p.grams.has(token))shared++;
   const near=shared/(p.grams.size+grams.size-shared)>=.85;
   assert(p.sha256!==item.sha256,"Exact duplicate");
   if(near)assert(p.group===item.group&&p.split===item.split,"Group near duplicates before freezing");
  }
  prior.push({...item,grams});
 }
 assert(cases.some(x=>x.split==="held-out"));
 const manifest={analyzer:fingerprints(),cases};
 save(output,manifest);
 console.log(hash(fs.readFileSync(output)));
}
if(mode==="score"){
 assert.equal(hash(fs.readFileSync(input)),process.argv[5],"Supply recorded freeze digest");
 const {analyzer,cases}=read(input);
 assert.deepEqual(fingerprints(),analyzer);
 const {verify}=await tsImport("../lib/analysis/engine.ts",import.meta.url);
 const rows=cases.filter(c=>c.split==="held-out").map(({id,language,category,code,label,sha256})=>{
  const f="case."+({python:"py",javascript:"js",typescript:"ts",react:"tsx"})[language];
  const r=verify({[f]:code},f,language);
  const predicted=r.issues.some(i=>i.rule===category);
  return {id,sha256,language,category,label,predicted,outcome:outcome(label,predicted),unsupported:r.verification?.types==="UNSUPPORTED"};
 });
 assert.deepEqual(fingerprints(),analyzer);
 const result={digest:process.argv[5],...summarize(rows)};
 save(output,result);console.log(result.overall);
}
assert(["score","freeze","replay"].includes(mode));

