
import { tsImport } from "tsx/esm/api";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { performance } from "node:perf_hooks";
const { verify } = await tsImport("../lib/analysis/engine.ts", import.meta.url);
const repos = "expressjs/express fastify/fastify nestjs/nest axios/axios lodash/lodash prisma/prisma trpc/trpc colinhacks/zod Automattic/mongoose socketio/socket.io winstonjs/winston pinojs/pino date-fns/date-fns honojs/hono strapi/strapi vercel/next.js facebook/react shadcn-ui/ui TanStack/query pmndrs/zustand react-hook-form/react-hook-form calcom/cal.com dubinc/dub excalidraw/excalidraw supabase/supabase appwrite/appwrite medusajs/medusa refinedev/refine chakra-ui/chakra-ui mui/material-ui tiangolo/fastapi pallets/flask django/django psf/requests encode/httpx pydantic/pydantic sqlalchemy/sqlalchemy celery/celery scrapy/scrapy langchain-ai/langchain huggingface/transformers pytest-dev/pytest yt-dlp/yt-dlp home-assistant/core getsentry/sentry juice-shop/juice-shop OWASP/NodeGoat adeyosemanputra/pygoat digininja/DVWA WebGoat/WebGoat".split(" ");
const frozen = ["scanner","engine","compiler","score"].map(n=>"lib/analysis/"+n+".ts");
const hash = text=>createHash("sha256").update(text).digest("hex");
const hashes = async()=>Object.fromEntries(await Promise.all(frozen.map(async p=>[p,hash(await readFile(p))])));
const startHashes = await hashes();
const data = {startedAt:new Date().toISOString(),revision:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),analyzerSha256:startHashes,methodology:{selection:"One production source file per repository from HEAD tree, preferring 800-7000 byte src/lib files. Excludes tests, fixtures, examples, generated code and declarations. At most eight candidates tried; under 300 lines and 20000 characters. No external program executed or dependencies installed.",context:"Isolated file analysis using local trusted compiler definitions. Missing project files/types are context limitations, not confirmed defects.",timing:"One cold/first-observed analyzer invocation per file, excluding network. Includes proposal verification. Sequential execution.",labels:"Pending independent source review. Analyzer findings alone do not establish truth.",independence:"External source provenance. Selection and review performed internally by Codex. Not external human validation. No engine tuning."},results:[],skips:[]};
const sources=[];
async function get(url){
 for(let attempt=0;attempt<3;attempt++){
  const r=await fetch(url,{headers:{"User-Agent":"SlopGuard-external-benchmark","Accept":"application/vnd.github+json"},signal:AbortSignal.timeout(30000)});
  if(r.ok)return r;
  if((r.status===429||r.status>=500)&&attempt<2){await new Promise(done=>setTimeout(done,Math.min(5000,Number(r.headers.get("retry-after")||1)*1000)));continue;}
  throw Error("HTTP "+r.status+(r.headers.get("x-ratelimit-remaining")==="0"?" GitHub API rate limit exhausted":""));
 }
}
for(const repo of repos){
 try{
  const tree=await (await get("https://api.github.com/repos/"+repo+"/git/trees/HEAD?recursive=1")).json();
  if(!tree.sha||!Array.isArray(tree.tree))throw Error("Missing Git tree");
  const candidates=tree.tree.filter(f=>f.type==="blob"&&/\.(?:[cm]?[jt]sx?|py)$/.test(f.path)&&!/(?:^|\/)(?:tests?|__tests__|fixtures?|examples?|benchmarks?|dist|vendor|node_modules|migrations|__pycache__)(?:\/|$)|\.d\.ts$|(?:\.test|\.spec)\./i.test(f.path)&&f.size>=800&&f.size<=12000)
   .sort((a,b)=>{const rank=f=>(/(?:^|\/)(src|lib)\//.test(f.path)?0:1)*100000+Math.abs(f.size-3000);return rank(a)-rank(b)||a.path.localeCompare(b.path);});
  let chosen;
  for(const f of candidates.slice(0,8)){
   const url="https://raw.githubusercontent.com/"+repo+"/"+tree.sha+"/"+f.path;
   const response=await get(url);
   const code=await response.text();const lines=code.split("\n").length;
   if(lines>=15&&lines<300&&code.length<=20000){chosen={f,url,code,lines};break;}
  }
  if(!chosen)throw Error("No supported production source under limits among candidates"+(tree.truncated?" (tree truncated)":""));
  const {f,url,code,lines}=chosen;
  const language=f.path.endsWith(".py")?"python":/\.[jt]sx$/.test(f.path)?"react":/\.[cm]?js$/.test(f.path)?"javascript":"typescript";
  const t=performance.now();const result=verify({[f.path]:code},f.path,language);const elapsed=performance.now()-t;
  const changed=result.refactoredCode!==code;
  const v=result.verification;
  const record={repo,path:f.path,branch:"HEAD (default branch symbolic ref)",commit:tree.sha,blob:f.sha,url,language,lines,sha256:hash(code),treeTruncated:!!tree.truncated,milliseconds:Number(elapsed.toFixed(3)),slopScore:result.slopScore,craftGrade:result.craftGrade,findingsCount:result.issues.length,rules:[...new Set(result.issues.map(i=>i.rule||i.id))],findings:result.issues,fix:{proposed:changed,status:v?.status||"NOT RUN",decision:v?.decision,passed:changed&&v?.status==="PARTIALLY VERIFIED"&&v?.decision==="eligible-for-review"&&v.introduced.length===0,introduced:v?.introduced||[],warning:v?.warning||""},label:null};
  data.results.push(record);sources.push({repo,path:f.path,code});
  console.log(repo+" | "+f.path+" | "+lines+" lines | "+record.findingsCount+" findings");
 }catch(e){data.skips.push({repo,reason:String(e.message||e)});console.log(repo+" SKIP "+String(e.message||e));}
 await mkdir("docs",{recursive:true});
 await writeFile("docs/external-benchmark-data.json",JSON.stringify(data,null,2)+"\n");
 await writeFile("docs/.external-source-review.json",JSON.stringify(sources,null,2)+"\n");
}
data.completedAt=new Date().toISOString();data.analyzerUnchanged=JSON.stringify(startHashes)===JSON.stringify(await hashes());
const times=data.results.map(r=>r.milliseconds).sort((a,b)=>a-b);
const q=p=>times.length?times[Math.ceil(p*times.length)-1]:null;
const counts={};for(const r of data.results)for(const f of r.findings)counts[f.rule||f.id]=(counts[f.rule||f.id]||0)+1;
data.summary={targets:repos.length,fetched:data.results.length,skipped:data.skips.length,medianMs:q(.5),p95Ms:q(.95),totalFindings:data.results.reduce((n,r)=>n+r.findingsCount,0),proposed:data.results.filter(r=>r.fix.proposed).length,passed:data.results.filter(r=>r.fix.passed).length,introduced:data.results.reduce((n,r)=>n+r.fix.introduced.length,0),topRules:Object.entries(counts).sort((a,b)=>b[1]-a[1])};
await writeFile("docs/external-benchmark-data.json",JSON.stringify(data,null,2)+"\n");
console.log(JSON.stringify(data.summary,null,2));

await import("./report-external-benchmark.mjs");
