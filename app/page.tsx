"use client";

import {useEffect,useRef,useState} from "react";
import {scoreLabel} from "@/lib/analysis/score";
import {fixEvidence} from "@/lib/fixEvidence";
import {unzip} from "@/lib/project";
import {maxArchiveBytes,maxFiles,maxProjectBytes} from "@/lib/projectLimits";
import {Health,Timeline,type Entry} from "@/components/ReviewTools";
import Header from "@/components/Header";
import CodeEditorPane from "@/components/CodeEditorPane";
import AuditResultsPane from "@/components/AuditResultsPane";
import {SAMPLE_PRESETS} from "@/lib/samples";
import {JUDGE_DEMOS,hasUnsavedCode} from "@/lib/judgeDemo";
import {validFile} from "@/lib/privacy";
import type {AuditResult,SupportedLanguage} from "@/types/audit";

const examples=[
 ...SAMPLE_PRESETS.map(p=>({label:p.label,code:p.sloppyCode,language:p.language})),
 {label:"Invalid TypeScript API",code:"export const total = [1,2,3].sumAll();",language:"typescript"},
 {label:"Floating request",code:'fetch("/api/tasks");',language:"javascript"},
 {label:"Clean control",code:"export const double = (n: number) => n * 2;",language:"typescript"},
 {label:"Rejected fix · unsafe evaluation",code:"export function calculate(input: string) { return eval(input); }",language:"typescript"},
 {label:"A · React clock cleanup",language:"react",code:`import { useEffect, useState } from "react";

export function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    setInterval(() => setNow(new Date()), 1000);
  }, []);
  return <time>{now.toLocaleTimeString()}</time>;
}`},
 {label:"B · Label formatter",language:"typescript",code:"export function label(name: string) {\n  return name.trim().toUppercase();\n}"},
 {label:"C · Check a caller",language:"typescript",code:"export function price(units: number) {\n  return units * 12;\n}"},
 {label:"D · Missing pricing policy",language:"typescript",code:"import { discount } from './policy';\nexport const amount = discount(120);"}
] as const;
function languageOf(file:string):SupportedLanguage{
 return file.endsWith(".py")?"python":file.endsWith("x")?"react":file.endsWith(".js")?"javascript":"typescript";
}
const ext={react:"tsx",typescript:"ts",javascript:"js",python:"py"};
type Project=Record<string,string>;
type Results=Record<string,AuditResult>;
const initial={"profile.tsx":examples[0].code};
const button="rounded-md border border-slate-700 px-2 py-1.5 text-xs hover:border-cyan-400 disabled:opacity-40";
export default function Home(){
 const [versions,setVersions]=useState<Record<string,string>>({});
 const [skippedFiles,setSkippedFiles]=useState<{path:string;reason:string}[]>([]);
 const [zipSourceCount,setZipSourceCount]=useState<number|null>(null);
 const [files,setFiles]=useState<Project>(initial);
 const [file,select]=useState("profile.tsx");
 const original=useRef<Project>(initial);
 const [undo,setUndo]=useState<Project>();
 const [results,setResults]=useState<Results>({});
 const [previous,setPrevious]=useState<AuditResult>();
 const [history,setHistory]=useState<Entry[]>([]);
 const last=useRef(new Map<string,{series:number;score:number;rules:string[]}>());
 const ids=useRef({audit:0,series:0});
 const tried=useRef(new Map<string,Set<string>>());
 const [aiLog,setLog]=useState<Record<string,string[]>>({});
 function record(name:string,r:AuditResult){
  const prior=last.current.get(name);
  const series=prior?.series??++ids.current.series;
  const rules=r.issues.map(i=>i.rule??"AI");
  const rest=[...rules];
  let fixed=0;
  for(const rule of prior?.rules??[]){
   const index=rest.indexOf(rule);
   if(index===-1)fixed++;else rest.splice(index,1);
  }
  last.current.set(name,{series,score:r.slopScore,rules});
  const entry:Entry={id:++ids.current.audit,series,time:new Date().toISOString(),score:r.slopScore,grade:scoreLabel(r),total:rules.length,
    high:r.issues.filter(i=>i.severity==="high").length,resolved:r.verification?.resolved.length??0,remaining:r.verification?.remaining.length??0,
    status:fixEvidence(r.verification).label,mode:r.mode??"static",delta:prior?r.slopScore-prior.score:undefined,newCount:prior?rest.length:undefined,fixed:prior?fixed:undefined};
  setHistory(old=>[entry,...old].slice(0,20));
 }
 const [mode,setMode]=useState("static");
 const [apiKey,setKey]=useState("");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState("");
 const active=useRef<AbortController|null>(null);
 const code=files[file],result=results[file];
 const language=languageOf(file);
 function cancel(){
  active.current?.abort();active.current=null;setBusy("");
 }
 function update(project:Project,name=file,reset=false){
  cancel();setError("");setFiles(project);select(name);setResults({});setPrevious(undefined);
  setLog({});tried.current.clear();
  if(reset){last.current.clear();setVersions({});setSkippedFiles([]);setZipSourceCount(null);original.current=project;setUndo(undefined)}
 }
 function example(index:number){
  if(hasUnsavedCode(files,original.current)&&!window.confirm("Replace unsaved code with this sample? Cancel to keep your workspace."))return;
  const e=examples[index],name="example."+ext[e.language];
  if(index===9){
   const source={"price.ts":e.code,"order.ts":"import { price } from './price';\nexport const total = price(3);"};
   update(source,"price.ts",true);return {name:"price.ts",source};
  }
  update({[name]:e.code},name,true);
  return {name,source:{[name]:e.code}};
 }
 async function run(project=files,name=file,candidate?:string,before?:AuditResult,retryAI=false){
  if(active.current)return;
  const selected=retryAI?"ai":candidate!==undefined||before?"static":mode;
  const prior=aiLog[name]??[];
  const retry=retryAI?prior.length+1:undefined;
  if(selected!=="static"){
   if(!apiKey.trim()){setError("Enter your own API key or switch to Static Analysis.");return}
   if(retryAI&&(!/^sk-\S{8,}$/.test(apiKey.trim())||prior.length>=3)){setError("Check your key or retry limit.");return}
   if(!window.confirm("Send the active file after best-effort privacy checks"+(retryAI?" and rule references":"")+" to OpenAI? This request may cost money."))return;
  }
  const controller=new AbortController();
  active.current=controller;setError("");setPrevious(before);
  function logAttempt(outcome:string){
   if(retryAI)setLog(old=>({...old,[name]:[...prior,outcome]}));
  }
  logAttempt("Request started · no completed response");
  const reports:Results={};
  try{
   const batch=candidate===undefined&&selected==="static"&&Object.keys(project).length>1;
   {
    const key=name;
    setBusy(key);
    const response=await fetch("/api/audit",{method:"POST",headers:{"Content-Type":"application/json"},
     signal:AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]),
     body:JSON.stringify({batch,code:project[key],file:key,files:Object.fromEntries(Object.entries(project).filter(([n])=>n!==key)),language:languageOf(key),mode:selected,candidate,retry,
      apiKey:selected==="static"?undefined:apiKey})});
    const data=await response.json();
    if(controller.signal.aborted)return;
    if(!response.ok){logAttempt("Failed · "+response.status);setError(data.error||"Audit failed");return}
    if(retryAI){
      const v=data.verification;
      const previousDrafts=tried.current.get(name)??new Set<string>();
      const duplicate=previousDrafts.has(data.refactoredCode)||data.refactoredCode===results[name]?.refactoredCode||data.refactoredCode===project[name];
      previousDrafts.add(data.refactoredCode);tried.current.set(name,previousDrafts);
      logAttempt((duplicate?"Repeated draft · ":"")+v.status+" · "+v.remaining.length+" remaining · "+v.introduced.length+" new");
      if(duplicate){setError("Repeated AI draft. Original and prior review preserved.");return}
    }
    for(const n of batch?Object.keys(project):[name]){
     reports[n]={...(batch?data.reports[n]:data),analyzedAt:new Date().toISOString(),language:languageOf(n),files:Object.keys(project)};
    }
   }
   setResults(old=>candidate===undefined&&selected==="static"?reports:{...old,...reports});
   record(name,reports[name]);
   if(window.matchMedia("(max-width: 1023px)").matches)
    requestAnimationFrame(()=>document.querySelector('[aria-label="Audit results"]')?.scrollIntoView({block:"start"}));
  }catch(e){if(!controller.signal.aborted)setError(e instanceof DOMException&&e.name==="TimeoutError"?"Audit timed out":"Audit service unavailable")}
  finally{if(active.current===controller){active.current=null;setBusy("")}}
 }
 useEffect(()=>{
  function shortcut(e:KeyboardEvent){if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.repeat){e.preventDefault();void run()}}
  window.addEventListener("keydown",shortcut);return()=>window.removeEventListener("keydown",shortcut)
 });
 useEffect(()=>()=>active.current?.abort(),[]);
 async function upload(list:File[]){
  cancel();
  if(list.length===1&&/\.zip$/i.test(list[0].name)){
   const archive=list[0],controller=new AbortController();active.current=controller;
   try{
    if(archive.size>maxArchiveBytes)throw Error();
    const data=await unzip(await archive.arrayBuffer(),controller.signal);
    if(!controller.signal.aborted){
     const first=Object.keys(data.files)[0];
     if(first)update(data.files,first,true);
     else setError("The ZIP contains no supported source files within the limits.");
     setVersions(data.versions);
     setSkippedFiles(data.skipped);
     setZipSourceCount(Object.keys(data.files).length);
    }
   }catch{if(!controller.signal.aborted)setError("ZIP rejected. Use up to "+maxFiles+" unique UTF-8 sources within "+maxProjectBytes+" bytes and optional npm metadata.")}
   finally{if(active.current===controller)active.current=null}
   return
  }
  if(!list.length||list.length>maxFiles||list.reduce((sum,f)=>sum+f.size,0)>maxProjectBytes||list.some(f=>!validFile(f.name)||f.size>20000)||new Set(list.map(f=>f.name)).size!==list.length){
   setError("Choose up to "+maxFiles+" unique JS, JSX, TS, TSX or Python files, 20 KB each and "+maxProjectBytes+" bytes total.");return
  }
  const controller=new AbortController();active.current=controller;
  try{
   const project:Project={};
   for(const f of list){
    controller.signal.throwIfAborted();
    const content=new TextDecoder("utf-8",{fatal:true}).decode(await f.arrayBuffer());
    if(content.includes("\0")||!content.trim())throw Error();
    project[f.name]=content;
   }
   if(!controller.signal.aborted)update(project,list[0].name,true);
  }catch{if(!controller.signal.aborted)setError("Choose nonempty UTF-8 source files.")}
  finally{if(active.current===controller)active.current=null}
 }
 function jump(line:number){
  const area=document.querySelector<HTMLTextAreaElement>('textarea[aria-label="Code to audit"]');
  if(!area)return;
  const rows=area.value.split("\n"),start=rows.slice(0,line-1).reduce((n,s)=>n+s.length+1,0);
  area.focus();area.setSelectionRange(start,start+(rows[line-1]?.length??0));
  area.scrollTop=Math.max(0,(line-4)*parseFloat(getComputedStyle(area).lineHeight));
 }
 const ranked=Object.keys(files).sort((a,b)=>(results[b]?.slopScore??0)-(results[a]?.slopScore??0));
 return <div className="flex min-h-dvh flex-col bg-[#080d17] font-sans [color-scheme:dark] lg:h-dvh lg:min-h-[740px] [&_button]:cursor-pointer [&_button:focus-visible]:outline-cyan-300">
 <Header apiKey={apiKey} onKeyChange={setKey} mode={mode} onMode={v=>{cancel();setMode(v);setError("")}}
 onRun={()=>void run()} busy={!!busy}/>
 <main className="mx-auto flex w-full max-w-[1800px] min-h-0 flex-1 flex-col gap-3 p-3 sm:px-6">
 <div className="flex flex-wrap items-center gap-2 text-xs">
 <select className={button+" max-w-full bg-slate-900"} aria-label="Load example" value="" onChange={e=>example(+e.target.value)}>
 <option disabled value="">Load example</option>{examples.map((x,i)=><option key={i} value={i}>{x.label}</option>)}</select>
 {JUDGE_DEMOS.map(d=><button key={d.label} className={button} disabled={!!busy} onClick={()=>{
  if(hasUnsavedCode(files,original.current)&&!window.confirm("Replace unsaved code with this sample? Cancel to keep your workspace."))return;
  const name="example."+ext[d.language];update({[name]:d.code},name,true);setMode("static");
 }}>{d.label}</button>)}
 <label className={button+" cursor-pointer focus-within:ring"}>Open files / ZIP<input className="sr-only" type="file" multiple accept=".ts,.tsx,.js,.jsx,.py,.zip" onChange={e=>{void upload(Array.from(e.target.files??[]));e.target.value=""}}/></label>
 <button className={button} disabled={!undo} onClick={()=>{if(undo)update(undo,file in undo?file:Object.keys(undo)[0]);setUndo(undefined)}}>Undo apply</button>
 <button className={button} onClick={()=>update(original.current,Object.keys(original.current)[0],true)}>Restore original</button>
 <button className={button} onClick={()=>update({"editor.ts":""},"editor.ts",true)}>Clear workspace</button>
 <details className="relative"><summary className="cursor-pointer text-cyan-300">Dependencies</summary>
 <div className="absolute right-0 z-30 max-h-64 w-64 overflow-auto rounded-lg border border-slate-700 bg-slate-900 p-3 shadow-xl">
 <p className="mb-2">Imports · select a file</p>
 {ranked.map(n=><button key={n} className="block w-full truncate py-1 text-left hover:text-cyan-300" onClick={()=>{cancel();select(n);setPrevious(undefined)}}>{n} → {results[n]?.imports?.join(", ")||"No recorded imports"}</button>)}
 <p className="mt-3 text-white">ZIP manifest vs lock</p>
 {Object.entries(versions).map(([n,v])=><p key={n}>{n} · {v}</p>)}
 {!Object.keys(versions).length&&"Unverified"}</div></details>
 <details className="relative"><summary className="cursor-pointer text-cyan-300">Benchmark</summary>
 <div className="absolute right-0 z-30 w-96 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl">
 <h2 className="text-sm font-semibold text-white">Benchmark evidence · 23 Dec 2026</h2>
 <p className="mt-1 text-slate-300">Engine a8a36fc · defects / controls · precision / recall / F1</p>
 {[
 ["New internal pairs · 64","32 / 32","1.000 / 0.875 / 0.933","Exact diagnostic match. Two different compiler codes and two missed Python targets. Full typing unavailable for Python."],
 ["Internal replay · 62","32 / 30","1.000 / 0.906 / 0.951","After tuning. Historical F1 0.783 at d5ad600. Three misses under the original matcher. Six separate draft checks."],
 ["External replay · 50","26 / 24","1.000 / 0.923 / 0.960","Reconstructed rule targets after tuning. Baseline F1 0.372 at ea1b8c7. Two Python misses."],
 ["Earlier synthetic · 44","26 / 18","1.000 / 0.885 / 0.939","Exact rule replay. Three related diagnostic codes missed."],
 ["Historical replay · 36","21 / 15","1.000 / 0.952 / 0.976","Exact rule replay. One related code missed."],
 ["Development · 52","34 / 18","1.000 / 1.000 / 1.000","Targeted regressions, including rule exclusions. Static passes on 5/22 original proposals."]
 ].map(([title,counts,metrics,note])=><section key={title} className="mt-3 border-t border-slate-700 pt-2">
 <strong className="text-white">{title}</strong><span className="float-right">{counts}</span>
 <p className="my-1 font-mono text-cyan-200">{metrics}</p><p>{note}</p></section>)}
 <p className="mt-2 text-slate-300">Codex helped reproduce failures and freeze the analyzer before the paired evaluation. See the repository evidence pack.</p>
 <p className="mt-3 text-amber-200">Small sets. Runtime behavior untested.</p></div></details>
 <Health reports={results} names={ranked} versions={versions} jump={(n,line)=>{cancel();select(n);setPrevious(undefined);requestAnimationFrame(()=>jump(line))}}/>
 {zipSourceCount!==null&&<details className="text-sm text-amber-200">
  <summary>{zipSourceCount} source files imported · {skippedFiles.length} ZIP entries skipped</summary>
  <ul className="max-h-48 overflow-auto">{skippedFiles.map(({path,reason})=><li key={path}>{path} · {reason}</li>)}</ul>
 </details>}
 <Timeline rows={history} clear={()=>{last.current.clear();setHistory([])}}/>
 </div>
 <div className="flex max-h-36 flex-wrap items-center gap-2 overflow-y-auto text-xs text-slate-400">
 {ranked.map(name=><div key={name} className="flex items-center gap-1"><button className={button+" max-w-52 truncate aria-pressed:border-cyan-400 aria-pressed:text-cyan-300"} aria-pressed={file===name} onClick={()=>{cancel();select(name);setPrevious(undefined)}}>{name} {results[name]&&" · "+results[name].issues.length+" findings"}</button>
 {ranked.length>1&&<button aria-label={"Remove "+name} onClick={()=>{const next={...files};delete next[name];update(next,file===name?Object.keys(next)[0]:file)}}>×</button>}</div>)}
 <span>{Object.values(results).reduce((n,r)=>n+r.issues.length,0)} findings · highest score first</span>
 {busy&&<button className={button+" text-amber-300"} onClick={cancel}>Cancel audit · {busy}</button>}
 </div>
 {error&&<div role="alert" className="text-sm text-rose-300">{error} <button className={button} onClick={()=>run()}>Retry</button> <button className={button} onClick={()=>{setMode("static");setError("")}}>Switch to static</button></div>}
 <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2 lg:grid-rows-1">
 <CodeEditorPane code={code} language={language} isLoading={!!busy} onRun={()=>run()}
 onCode={v=>update({...files,[file]:v})} onLanguage={l=>{
 const name=file.replace(/\.[^.]+$/,"."+ext[l]);
 if(name!==file&&name in files){setError("File name already in use");return}
 const next={...files};delete next[file];next[name]=code;update(next,name)
 }}/>
 <AuditResultsPane key={file} result={result??null} original={code} previous={previous} isLoading={!!busy}
 onTry={()=>{const sample=example(0);if(sample)void run(sample.source,sample.name)}}
 retryLog={aiLog[file]??[]} retryReady={mode!=="static"&&/^sk-\S{8,}$/.test(apiKey.trim())}
 onRetry={()=>void run(files,file,undefined,undefined,true)}
 onJump={jump} onVerify={value=>run(files,file,value)}
 onApply={value=>{
 if(!result||busy||value!==result.refactoredCode||!fixEvidence(result.verification).eligible)return;
 const next={...files,[file]:value};setLog({});tried.current.clear();setUndo(files);setFiles(next);setResults({});void run(next,file,undefined,result)
 }}/>
 </div></main></div>
}
