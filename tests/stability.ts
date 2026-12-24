import assert from "node:assert/strict";
import {AnalysisError,isolated} from "../lib/isolated";
import {POST} from "../app/api/audit/route";

const files:Record<string,string>={};
for(let i=0;i<6;i++){
 files[i+".ts"]=Array.from({length:370},(_,j)=>
  "export const value"+j+": number = "+j+";").join("\n");
 assert(files[i+".ts"].length<=20000);
}
const input={files,file:"0.ts",lang:"typescript",batch:true};
const peaks:number[]=[];
const signal=new AbortController().signal;
const counts:Record<string,number>={};
async function job(timeout=20000,cancel=signal){
 let status="ok";
 try{
  const data=await isolated(input,cancel,timeout,peak=>peaks.push(peak)) as {reports:Record<string,{issues:unknown[]}>};
  assert.equal(Object.keys(data.reports).length,6);
  for(const r of Object.values(data.reports))assert.equal(r.issues.length,0);
 }catch(e){
  if(!(e instanceof AnalysisError))throw e;
  status=e.reason;
 }
 counts[status]=(counts[status]??0)+1;
 return status;
}
async function stress(){
 for(let i=0;i<3;i++)await Promise.all([job(),job(),job()]);
 await Promise.all([job(50),job(100)]);
 const controller=new AbortController();
 const pending=job(20000,controller.signal);
 setTimeout(()=>controller.abort(),300);
 await pending;
 await job(20000,AbortSignal.abort());
 const recovered=await job();
 const request=new AbortController();
 const response=POST(new Request("http://localhost/api/audit",{method:"POST",signal:request.signal,
  body:JSON.stringify({...input,code:files["0.ts"],language:"typescript",mode:"static"})}));
 setTimeout(()=>request.abort(),150);
 const cancelledStatus=(await response).status;
 console.log({bytes:Object.values(files).join("").length,counts,recovered,cancelledStatus,
  peakWorkerMiB:Math.max(...peaks)/1024,workerSamples:peaks.length,parentPeakMiB:process.resourceUsage().maxRSS/1024});
 assert.equal(cancelledStatus,499);
 assert.equal(recovered,"ok");
 assert.deepEqual(counts,{ok:7,busy:3,timeout:2,cancelled:2});
}
void stress();
