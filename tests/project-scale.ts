import assert from "node:assert/strict";
import {isolated,AnalysisError} from "../lib/isolated";
import {POST} from "../app/api/audit/route";
import {maxFiles,maxProjectBytes} from "../lib/projectLimits";
import type {AuditResult} from "../types/audit";

function project(count:number){
 const files:Record<string,string>={"src/base/index.ts":"export function add(n:number){return n+1}"};
 for(let i=1;i<count;i++){
  const declarations=Array.from({length:90},(_,j)=>"export const value"+j+" = "+i+" + "+j+";").join("\n");
  const name="src/features/module"+i;
  switch(i%5){
   case 0: if(i===5)files["utils.py"]="def clean(name: str): return name.strip()";
    else files[name+".py"]="from utils import clean\nlabel=clean('item')\n"; break;
   case 1: files[name+".ts"]="import {add} from '../base';\nexport const result=add("+(i===1?"'invalid'":i)+");\n"+declarations;break;
   case 2: files[name+".js"]="export function calculate(x){return x*2}\n"+declarations;break;
   case 3: files[name+".tsx"]="import {add} from '../base';\nexport const View=()=> <span>{add(1)}</span>;";break;
   case 4: files[name+".ts"]=i===4?"function sample(){var count=1;return count} export {sample}":"export {add} from '../base';\n"+declarations;break;
  }
 }
 assert.equal(Object.keys(files).length,count);
 return files;
}
const request=(files:Record<string,string>)=>POST(new Request("http://localhost/api/audit",{
 method:"POST",headers:{"Content-Type":"application/json"},
 body:JSON.stringify({file:"src/base/index.ts",code:files["src/base/index.ts"],files,batch:true,mode:"static"})
}));
async function run(){
 const sizes=[10,25,50,100,128].filter(n=>n<=maxFiles);
 let failures=0;
 for(const count of sizes){
  const files=project(count);
  const started=performance.now();
  let peak=0;
  try{
   const {reports}=await isolated({files,file:"src/base/index.ts",batch:true,lang:"typescript"},
    new AbortController().signal,20000,kib=>peak=kib/1024) as {reports:Record<string,AuditResult>};
   const values=Object.values(reports);
   console.log({count,ms:Math.round(performance.now()-started),peakMiB:peak.toFixed(2),
    analyzed:values.length,static:values.filter(r=>r.coverage==="STATIC").length,
    partial:values.filter(r=>r.coverage==="PARTIAL").length,bytes:Buffer.byteLength(Object.values(files).join(""))});
   assert.deepEqual(Object.keys(reports).sort(),Object.keys(files).sort());
   assert(reports["src/features/module1.ts"].issues.some(i=>i.rule==="TS2345"));
   assert(reports["src/features/module4.ts"].verification?.decision==="eligible-for-review");
   assert(!values.some(r=>r.issues.some(i=>i.rule==="TS2307")));
  }catch(e){
   if(!(e instanceof AnalysisError))throw e;
   failures++;console.log({count,error:e.reason});
  }
 }
 assert.equal(failures,0);
 assert.equal((await request(project(maxFiles+1))).status,413);
 if(maxFiles*20000>maxProjectBytes){
  const full=project(maxFiles);
  for(const key of Object.keys(full))full[key]="x".repeat(20000);
  assert.equal((await request(full)).status,413);
 }
 const batch=project(Math.min(maxFiles,100));
 const response=await request(batch);
 assert.equal(response.status,200);
 assert.equal(Object.keys((await response.json()).reports).length,Object.keys(batch).length);
 const atLimit=Object.fromEntries(Array.from({length:maxFiles},(_,i)=>[
  i===0?"src/base/index.ts":"src/extra"+i+".ts","export const value = "+i
 ]));
 const limitResponse=await request(atLimit);
 assert.equal(limitResponse.status,200);
 assert.equal(Object.keys((await limitResponse.json()).reports).length,maxFiles);
 console.log("Batch API and configured limits passed");
}
void run();
