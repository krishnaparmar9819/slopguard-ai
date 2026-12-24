import {spawn} from "node:child_process";
import assert from "node:assert/strict";
for(const [count,bytes] of [[128,1900000],[256,1700000],[256,240000]]){
 const files={};
 for(let i=0;i<count;i++){
  const size=Math.floor(bytes/count)+(i<bytes%count?1:0);
  let code="";
  for(let j=0;code.length+45<size;j++)code+="export const value"+j+" = { count: "+j+" };\n";
  files["file"+i+".ts"]=code.padEnd(size);
 }
 const start=performance.now();
 const child=spawn(process.execPath,["--max-old-space-size=256","--max-semi-space-size=8","--import","tsx","scripts/isolated-audit.mjs"],{stdio:["ignore","ignore","pipe","ipc"],windowsHide:true});
 let stderr="",reply,timedOut=false;
 child.stderr.on("data",b=>stderr=(stderr+b).slice(-8000));
 child.on("message",m=>{reply=m;child.kill()});
 const timer=setTimeout(()=>{timedOut=true;child.kill()},20000);
 child.send({files,file:"file0.ts",lang:"typescript",batch:true});
 const exit=await new Promise(resolve=>child.on("close",resolve));
 clearTimeout(timer);
 console.log({count,bytes,ms:Math.round(performance.now()-start),exit,timedOut,oom:/heap out of memory/i.test(stderr),limit:reply?.limit??false,peakKiB:reply?.peakKiB??null});
 assert.equal(timedOut,false);
 assert.equal(reply?.limit,bytes>240000);
 if(bytes===240000)assert.equal(Object.keys(reply.result.reports).length,count);
}
