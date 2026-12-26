import {spawn} from "node:child_process";
import {createRequire} from "node:module";
import {join} from "node:path";
import {pathToFileURL} from "node:url";


export class AnalysisError extends Error {
 constructor(readonly reason:"timeout"|"cancelled"|"busy"|"failed"|"limit"|"exit"){
  super(reason);
 }
}
let running=0;
export function isolated(input:object,signal:AbortSignal,timeout=20000,
 onPeak?:(kib:number)=>void):Promise<unknown>{
 return new Promise((resolve,reject)=>{
  if(signal.aborted)return reject(new AnalysisError("cancelled"));
  if(running>=2)return reject(new AnalysisError("busy"));
  const root=process.cwd();
  const require=createRequire(join(root,"package.json"));
  let loader:string;
  try{loader=pathToFileURL(require.resolve("tsx")).href}
  catch{
   console.error("Analysis worker unavailable: loader_missing");
   return reject(new AnalysisError("exit"));
  }
  const child=spawn(process.execPath,["--max-old-space-size=256","--max-semi-space-size=8","--import",loader,join(root,"scripts/isolated-audit.mjs")],{
   cwd:root,
   env:{NODE_ENV:"production",SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,TSX_DISABLE_CACHE:"1",
    USERPROFILE:process.env.USERPROFILE,LOCALAPPDATA:process.env.LOCALAPPDATA,
    TEMP:process.env.TEMP,TMP:process.env.TMP,
    SLOPGUARD_MYPY_PYTHON:process.env.SLOPGUARD_MYPY_PYTHON,
    SLOPGUARD_SYNTAX_PYTHON:process.env.SLOPGUARD_SYNTAX_PYTHON},
   windowsHide:true,stdio:["ignore","ignore","pipe","ipc"]
  });
  running++;
  const cancel=()=>finish(new AnalysisError("cancelled"));
  const timer=setTimeout(()=>finish(new AnalysisError("timeout")),Math.min(timeout,20000));
  let settled=false;
  let outcome:unknown;
  let stderrTail="";
  child.stderr?.on("data",chunk=>{stderrTail=(stderrTail+chunk).slice(-8192)});
  function finish(result:unknown){
   if(settled)return;
   settled=true;
   outcome=result;
   clearTimeout(timer);
   signal.removeEventListener("abort",cancel);
   if(child.pid&&child.exitCode===null&&child.signalCode===null)child.kill("SIGKILL");
  }
  signal.addEventListener("abort",cancel,{once:true});
  child.on("error",()=>{
   console.error("Analysis worker unavailable: spawn_failed");
   finish(new AnalysisError("exit"));
  });
  child.once("close",()=>{
   running--;
   if(!settled){
    // Never log child stderr, source, paths or credentials from an audit.
    const memory=/heap out of memory|allocation failed/i.test(stderrTail);
    console.error("Analysis worker unavailable: "+(memory?"memory_limit":
     /ERR_MODULE_NOT_FOUND|Cannot find module/i.test(stderrTail)?"module_missing":
     /esbuild[\s\S]*(?:platform|binary)|platform[\s\S]*esbuild/i.test(stderrTail)?"transform_binary_missing":"unexpected_exit"));
    finish(new AnalysisError(memory?"limit":"exit"));
   }
   if(signal.aborted)reject(new AnalysisError("cancelled"));
   else if(outcome instanceof Error)reject(outcome);
   else resolve(outcome);
  });
  child.once("message",(m:{result?:unknown;limit?:boolean;peakKiB:number})=>{
   if(settled)return;
   finish(m.result??new AnalysisError(m.limit?"limit":"failed"));
   onPeak?.(m.peakKiB);
  });
  try{child.send(input,err=>{if(err)finish(new AnalysisError("exit"))})}
  catch{finish(new AnalysisError("failed"))}
 });
}
