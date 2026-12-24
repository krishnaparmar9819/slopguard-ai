import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {tsImport} from "tsx/esm/api";
const hash=x=>createHash("sha256").update(x).digest("hex");
const file="docs/matrix-freeze.json";
const files=fs.readdirSync("lib/analysis").map(n=>"lib/analysis/"+n).concat(["lib/privacy.ts","types/audit.ts","package-lock.json"]);
const hashes=Object.fromEntries(files.map(p=>[p,hash(fs.readFileSync(p))]));
if(process.argv.includes("--freeze")){
 const cases=[];
 for(const [language,ext] of Object.entries({typescript:"ts",javascript:"js",react:"tsx",python:"py"})){
 const py=ext==="py";
 const pairs=py?[
 ["mutable-default","def items(xs=[]): return xs","def items(xs=None): return xs"],
 ["bare-except","try: int('3')\nexcept: pass","try: int('3')\nexcept ValueError: pass"],
 ["literal-secret","password = 'demo-passphrase'","password = os.getenv('PASSWORD')"],
 ["debug-print","print('debug')","logger.info('ready')"],
 ["unsafe-deserialization","pickle.loads(raw)","json.loads(raw)"],
 ["shell-command","os.system(cmd)","subprocess.run(['date'])"],
 ["tls-disabled","requests.get(url, verify=False)","requests.get(url, verify=True)"],
 ["python-api","'word'.toUpperCase()","'word'.upper()"]]:[
 ["legacy-var","var counter=1; counter++;","let counter=1; counter++;","safe"],
 ["unsafe-json","JSON.parse('bad');","try { JSON.parse('3') } catch { throw Error() }"],
 ["dynamic-eval","eval('2+3');","Number('2');"],
 ["literal-secret","const password='demo-passphrase'; void password;","const password=process.env.PASSWORD; void password;"],
 ["unhandled-fetch","fetch('/orders');","fetch('/orders').catch(()=>null);"],
 ["dom-html","document.body.innerHTML=location.hash;","document.body.textContent=location.hash;"],
 ["empty-catch","try { decodeURI('%') } catch {}","try { decodeURI('%') } catch { throw Error() }"],
 ["http-url","fetch('http://api.example.org/v1').catch(()=>null);","fetch('http://localhost:8000').catch(()=>null);"]];
 const contexts=py?["@","def run():\n  @","if ready:\n  @","class Job:\n  @","for job in queue:\n  @","async def task():\n  @","try:\n  @\nfinally: cleanup()","with guard:\n  @"]:["@","export function run(){ @ }","if (Date.now()){ @ }","export class Job { run(){ @ } }","for(const item of [1]){ void item; @ }","export async function task(){ @ }","try { @ } finally { Date.now() }",ext==="tsx"?"export function Widget(){ @ return <div/> }":"export const op=()=>{ @ };"];
 for(const [rule,bad,good,fix] of pairs)for(const context of contexts)for(const badCase of [true,false]){
 const indent=context.split("@")[0].split("\n").pop().match(/^ */)[0];
 cases.push({language,ext,rule,badCase,fix:badCase?fix||"review":"none",code:context.replace("@",(badCase?bad:good).replaceAll("\n","\n"+indent))});
 }}
 fs.writeFileSync(file,JSON.stringify({date:new Date(),revision:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),hashes,cases},null,2),{flag:"wx"});
 process.exit(0);
}
const raw=fs.readFileSync(file),d=JSON.parse(raw);
if(JSON.stringify(hashes)!==JSON.stringify(d.hashes))throw Error("Analyzer differs from freeze");
const {verify}=await tsImport("../lib/analysis/engine.ts",import.meta.url);
const rows=d.cases.map(({language,ext,rule,badCase,code,fix},index)=>{
 const start=performance.now(),name="sample."+ext,r=verify({[name]:code},name,language);
 const ms=performance.now()-start,rules=r.issues.map(i=>i.rule),hit=rules.includes(rule);
 return {index,language,rule,fix,ms,rules,outcome:hit?badCase?"TP":"FP":badCase?"FN":"TN",changed:r.refactoredCode!==code,accepted:r.verification?.decision==="eligible-for-review",introduced:r.verification?.introduced.length};
});
function stats(a){
 const [tp,fp,tn,fn]=["TP","FP","TN","FN"].map(k=>a.filter(r=>r.outcome===k).length);
 const n=a.length,t=a.map(x=>x.ms).sort((a,b)=>a-b),safe=a.filter(x=>x.fix==="safe");
 const div=(x,y)=>y?x/y:null;
 return {n,tp,fp,tn,fn,precision:div(tp,tp+fp),recall:div(tp,tp+fn),f1:div(2*tp,2*tp+fp+fn),accuracy:(tp+tn)/n,specificity:div(tn,tn+fp),fpr:div(fp,fp+tn),fnr:div(fn,tp+fn),median:(t[n/2-1]+t[n/2])/2,p95:t[Math.ceil(n*.95)-1],safe:safe.length,safeAccepted:safe.filter(x=>x.accepted).length,proposed:a.filter(x=>x.changed).length,accepted:a.filter(x=>x.accepted).length,introduced:a.reduce((v,x)=>v+x.introduced,0)};
}
const group=k=>Object.fromEntries([...new Set(rows.map(x=>x[k]))].map(v=>[v,stats(rows.filter(x=>x[k]===v))]));
const result={freeze:hash(raw),overall:stats(rows),languages:group("language"),categories:group("rule"),maxRssKiB:process.resourceUsage().maxRSS,rows};
fs.writeFileSync(process.argv[2]||"docs/matrix-results.json",JSON.stringify(result,null,2),{flag:"wx"});
console.log(result.overall);
