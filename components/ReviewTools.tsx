"use client";
import {useState} from "react";
import {maxFiles} from "@/lib/projectLimits";
import type {AuditResult,Verification} from "@/types/audit";
const button="rounded-lg border border-slate-600 px-3 py-2 text-xs text-cyan-100 hover:border-cyan-300 disabled:opacity-50";
const popup="absolute right-0 z-40 mt-2 w-96 max-w-[90vw] space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm shadow-xl";
function save(name:string,text:string){
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
export function Suggestions({result}:{result:AuditResult}){
 const [value,set]=useState(result.suggestions??"");
 const [message,notify]=useState("");
 return <section className="space-y-3 text-sm">
  <h3 className="font-semibold text-cyan-200">Suggested — Not Executed</h3>
  <p>Review and adapt these checks in a trusted test project. Bind original and revised to your own modules. Compare only deterministic, side-effect-free behavior.</p>
  <textarea aria-label="Suggested tests" className="w-full rounded-xl bg-slate-950 p-3 font-mono text-xs leading-6" rows={10} spellCheck={false} value={value} onChange={e=>{set(e.target.value);notify("")}}/>
  <div className="flex flex-wrap gap-2">
   <button className={button} onClick={async()=>{try{await navigator.clipboard.writeText(value);notify("Copied")}catch{notify("Select and copy the text manually.")}}}>Copy tests</button>
   <button className={button} onClick={()=>save(result.language==="python"?"test_review.py":"review.test.js",value)}>Download tests</button>
   <span role="status">{message}</span>
  </div>
  <p>Check empty and invalid inputs against the documented contract. Confirm outputs and side effects on the original failure path.</p>
  {Array.from(new Set(result.issues.map(i=>i.rule))).map(rule=>{
   const check=rule==="unhandled-fetch"?"Simulate a rejected request and a non-OK response separately. Verify the caller sees the intended failure.":
    rule==="mutable-default"?"Call twice without arguments and check that state does not leak between calls. Test explicit None separately.":
    rule?.startsWith("effect-")?"Mount, change dependencies and unmount. Check that subscriptions and timers are released once.":
    rule==="render-update"?"Render twice with unchanged props. Check that state settles without repeated updates.":
    rule==="unsafe-json"?"Try an empty string, malformed JSON and a valid object. Check the error policy.":null;
   return check?<p key={rule} className="border-l-2 border-cyan-400 pl-3">{check}</p>:null;
  })}
 </section>
}
export type Entry={id:number;series:number;time:string;score:number;grade:string;total:number;high:number;resolved:number;remaining:number;status:string;mode:string;delta?:number;newCount?:number;fixed?:number};
export function Timeline({rows,clear}:{rows:Entry[];clear:()=>void}){
 return <details className="relative ml-auto">
 <summary className="cursor-pointer text-cyan-200">History ({rows.length})</summary>
 <div className={popup}>
  <h3 className="font-bold">Quality timeline</h3>
  <p className="text-xs text-slate-300">Last 20 active-file audits. Bars show measured scores. Changes compare the same file in this session.</p>
  {!rows.length&&<p>Run an audit to start tracking revisions.</p>}
  {rows.map(h=><details key={h.id} className="rounded-lg bg-slate-950 p-3">
   <summary className="cursor-pointer">#{h.id} · File {h.series} · {h.score}/100 · {h.grade}
   <span className={h.delta&&h.delta>0?"text-rose-300":"text-emerald-300"}>{h.delta===undefined?"":h.delta>0?" ↑ +"+h.delta:" Δ "+h.delta}</span>
   <span className="my-2 block h-1.5 rounded bg-slate-700"><span className="block h-full rounded bg-cyan-300" style={{width:h.score+"%"}}/></span>
   {h.fixed!==undefined&&<span className="text-xs">{h.fixed} resolved · {h.newCount} new since prior audit</span>}</summary>
   <p className="mt-2 text-xs">{h.time} · {h.mode} · {h.total} findings · {h.high} high</p>
   <p className="text-xs">Draft {h.status} · {h.resolved} resolved · {h.remaining} remaining</p>
  </details>)}
  <button className={button} disabled={!rows.length} onClick={()=>save("quality-history.json",JSON.stringify(rows,null,2))}>Export history</button>{" "}
  <button className={button} onClick={clear}>Clear session</button>
 </div></details>
}
export function Health({reports,names,versions,jump}:{reports:Record<string,AuditResult>;names:string[];versions:Record<string,string>;jump:(name:string,line:number)=>void}){
 const rows=names.filter(n=>reports[n]);
 const issues=rows.flatMap(n=>reports[n].issues);
 const complete=rows.filter(n=>reports[n].verification?.types==="PASSED").length;
 const unsupported=rows.filter(n=>reports[n].verification?.types==="UNSUPPORTED").length;
 return <details className="relative"><summary className="cursor-pointer text-cyan-200">Project health</summary>
 <div className={popup}>
 <h3 className="font-bold">{rows.length}/{names.length} supported files analyzed · limit {maxFiles}</h3>
 <p className="text-xs text-slate-300">Only accepted sources count. Excluded ZIP entries are outside coverage. Highest file score indicates priority.</p>
 {rows.length>0&&<>
 <p className="text-cyan-200">Highest score {Math.max(...rows.map(n=>reports[n].slopScore))} / 100</p>
 <p>{["high","medium","low"].map(s=>issues.filter(i=>i.severity===s).length+" "+s).join(" · ")}</p>
 <p className="text-xs">{Array.from(new Set(issues.map(i=>i.category))).map(c=>c+" "+issues.filter(i=>i.category===c).length).join(" · ")}</p>
 <p>Draft types passed {complete}/{rows.length} · unsupported {unsupported} · runtime not run</p>
 {rows.map(n=><section key={n} className="rounded-lg bg-slate-950 p-3">
  <strong>{n} · {reports[n].slopScore}/100</strong>
  <p className="text-xs text-slate-400">Imports {reports[n].modules?.join(", ")||"none recorded"}</p>
  {reports[n].issues.map(i=><button className="block py-1 text-left text-xs text-cyan-200" key={i.id} onClick={e=>{e.currentTarget.closest("details")?.removeAttribute("open");jump(n,i.line??1)}}>{i.lineHint} · {i.title}</button>)}
 </section>)}</>}
 <p>Dependency metadata · {Object.keys(versions).length?"local ZIP only":"Unverified"}</p>
 {Object.entries(versions).map(([k,v])=><p key={k}>{k} · {v}</p>)}
 </div></details>
}
export function Explanation({v,result}:{v:Verification;result:AuditResult}){
 const failed=v.status==="FAILED";
 const first=result.issues[0];
 return <section className="space-y-2 rounded-xl border border-slate-700 bg-slate-950/50 p-4">
 <h3 className={failed?"font-bold text-rose-200":"font-bold text-cyan-200"}>{failed?"Why application is blocked":"Revision evidence"}</h3>
 <p>{first?first.lineHint+" · "+first.title:"No original finding"}</p>
 {v.attempts?.map((a,i)=><div key={i} className="border-l-2 border-slate-600 pl-3">
  <p>Attempt {i+1} · {a.strategy}</p>
  <p className="text-xs text-slate-300">{a.outcome} · {a.remaining} remain · {a.introduced} new</p>
  <p>{a.reason}</p>
 </div>)}
 <p>Missing context · {v.unknown?.join(" · ")||"No missing declarations reported"}</p>
 {v.types==="UNSUPPORTED"&&<p>Python literal hints only. Full typing is unsupported.</p>}
 {v.evidence?.map((line,i)=><p className="font-mono text-xs" key={i}>{line}</p>)}
 <p className="text-amber-200">Manual review required. {v.introduced.length?"Check the new diagnostics below and revise the draft.":first?.fixSuggestion??"Review the intended behavior in trusted tests."}</p>
 </section>
}
