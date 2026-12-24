import {verify,verifyProject} from "../lib/analysis/engine.ts";
import {workerSourceBytes} from "../lib/projectLimits.ts";
process.once("message",({files,file,lang,candidate,batch,mode,ai,diagnosticsOnly})=>{
 let bytes=0;
 let resourceLimited=false;
 const budget=4*1024*1024;
 function account(report){
  if(process.memoryUsage().heapUsed>200*1024*1024){
   resourceLimited=true;
   throw Error("Analysis heap budget");
  }
  bytes+=Buffer.byteLength(JSON.stringify(report));
  if(bytes>budget)throw Error("Report limit");
 }
 try {
  const sourceBytes=Object.values(files).reduce((total,code)=>total+Buffer.byteLength(code),0);
  if(sourceBytes>workerSourceBytes){
   resourceLimited=true;
   throw Error("Analysis source budget");
  }
  const result=diagnosticsOnly
   ?verify(files,file,lang,files[file]).issues.slice(0,8).map(({rule,line,category})=>({rule,line,category}))
   :batch?{reports:verifyProject(files,undefined,account)}:verify(files,file,lang,candidate,ai,mode);
  const limit=Buffer.byteLength(JSON.stringify(result))>budget;
  process.send({result:limit?undefined:result,limit,peakKiB:process.resourceUsage().maxRSS});
 } catch {process.send({failed:true,limit:resourceLimited||bytes>budget,peakKiB:process.resourceUsage().maxRSS});}
});
