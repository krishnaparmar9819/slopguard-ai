// Run after next build. Test only files in the audit route's deployment trace.
import assert from "node:assert/strict";
import {mkdtemp,readFile,mkdir,copyFile,rm} from "node:fs/promises";
import {join,dirname,resolve,relative,isAbsolute} from "node:path";
import {tmpdir} from "node:os";
import {spawn} from "node:child_process";
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";

const root=process.cwd();
const tracePath=join(root,".next/server/app/api/audit/route.js.nft.json");
const trace=JSON.parse(await readFile(tracePath,"utf8"));
const dir=await mkdtemp(join(tmpdir(),"slopguard-worker-package-"));
try{
 const traced=new Set();
 let bytes=0;
 for(const name of trace.files){
  const source=resolve(dirname(tracePath),name),key=relative(root,source);
  assert(!key.startsWith("..")&&!isAbsolute(key),"Trace escaped project root");
  traced.add(key.replaceAll("\\","/"));
  const destination=join(dir,key);
  await mkdir(dirname(destination),{recursive:true});
  await copyFile(source,destination);
  bytes+=(await readFile(source)).length;
 }
 for(const name of ["scripts/isolated-audit.mjs","lib/analysis/engine.ts","lib/fixEvidence.ts","tsconfig.json","package-lock.json"]){
  assert(traced.has(name),"Deployment trace missing "+name);
 }
 const loader=pathToFileURL(createRequire(join(dir,"package.json")).resolve("tsx")).href;
 async function check(file,lang,code,expected){
  const result=await new Promise((resolveResult,reject)=>{
   const child=spawn(process.execPath,["--max-old-space-size=256","--max-semi-space-size=8","--import",loader,join(dir,"scripts/isolated-audit.mjs")],{
    cwd:dir,env:{NODE_ENV:"production",TSX_DISABLE_CACHE:"1",SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,
     TEMP:process.env.TEMP,TMP:process.env.TMP},stdio:["ignore","ignore","pipe","ipc"],windowsHide:true,
   });
   let value,failed=false;
   const timer=setTimeout(()=>{failed=true;child.kill("SIGKILL");reject(Error("Packaged worker deadline"))},20000);
   child.once("error",error=>{clearTimeout(timer);reject(error)});
   child.once("message",message=>{value=message;child.kill("SIGKILL")});
   child.once("close",()=>{clearTimeout(timer);if(!failed){if(value)resolveResult(value);else reject(Error("Packaged worker exited without result"))}});
   child.send({files:{[file]:code},file,lang});
  });
  assert(result.result&&!result.failed&&!result.limit,"Packaged worker failed");
  assert(result.result.issues.some(i=>expected(i)),file+" expected diagnostic absent");
  console.log("PASS traced worker",lang);
 }
 await check("m.js","javascript","export const n = ;",i=>i.rule==="TS1109");
 await check("m.ts","typescript","export const n:number='wrong'",i=>i.rule==="TS2322");
 await check("m.tsx","react","import React from 'react'; export const n:number='wrong'; export default function Widget(){return <div>{n}</div>}",i=>i.rule==="TS2322");
 await check("m.py","python","def value(:\n    return 1",i=>i.rule==="syntax");
 console.log("PASS audit trace",traced.size,"files",bytes,"bytes. Uploaded code was parsed only.");
}finally{await rm(dir,{recursive:true,force:true})}
