"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Atom, ChartNoAxesColumn, Check, Copy, Download,
  Ghost, Layers3, Lightbulb, ListChecks, MessageSquareOff, ShieldAlert, ShieldCheck,
} from "lucide-react";
import {Suggestions,Explanation} from "./ReviewTools";
import {revisions} from "@/lib/project";
import {penalties,scoringExplanation,scoreLabel} from "@/lib/analysis/score";
import {reportText} from "@/lib/reportText";
import {fixEvidence} from "@/lib/fixEvidence";
import {verificationBadge,fixSafetySummary} from "@/lib/judgeDemo";
import type { AuditIssue, AuditResult, CraftGrade, Severity } from "@/types/audit";

interface ResultsProps {
  result: AuditResult | null;
  previous?: Pick<AuditResult, "slopScore" | "craftGrade">;
  original: string;
  isLoading: boolean;
  onRetry:()=>void;
  retryReady:boolean;
  retryLog:string[];
  onVerify:(value:string)=>void;
  onJump:(line:number)=>void;
  onTry: () => void;
  onApply: (code: string) => void;
}

const features = [
  [Ghost, "Hallucinations", "Invented imports and APIs", "bg-violet-400/10 text-violet-300"],
  [ShieldAlert, "Security Flaws", "Leaked keys and unsafe input", "bg-rose-400/10 text-rose-400"],
  [Layers3, "Over-Engineering", "Unnecessary complexity", "bg-amber-400/10 text-amber-300"],
  [MessageSquareOff, "Dead Comments", "Redundant notes and clutter", "bg-sky-400/10 text-sky-300"],
] as const;

const grades: Record<CraftGrade, string> = {
  Unrated: "bg-slate-700 text-slate-100",
  S: "bg-emerald-400/10 text-emerald-300",
  A: "bg-green-400/10 text-green-300",
  B: "bg-cyan-400/10 text-cyan-300",
  C: "bg-amber-400/10 text-amber-300",
  D: "bg-rose-400/10 text-rose-300",
};
const severityColors: Record<Severity, string> = {
  high: grades.D, medium: grades.C, low: grades.B,
};
const action = "inline-flex items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10";

function exportReport(result:AuditResult,json=false){
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob([reportText(result,json)],{type:json?"application/json":"text/markdown"}));
 link.download="slopguard-audit-report."+(json?"json":"md");
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

function EmptyState({ onTry }: Pick<ResultsProps, "onTry">) {
  return (
    <div className="m-auto flex w-full max-w-[620px] flex-col items-center px-4 py-6 text-center sm:px-7">
      <div aria-hidden="true" className="relative mb-4 grid h-36 w-full place-items-center">
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:14px_14px] [mask-image:radial-gradient(ellipse,black,transparent_72%)]" />
        <svg viewBox="0 0 200 160" className="absolute h-40 text-emerald-300">
          <defs>
            <radialGradient id="halo">
              <stop stopColor="#34d399" stopOpacity=".22" />
              <stop offset="1" stopColor="#34d399" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="80" r="80" fill="url(#halo)" />
          <g fill="none" stroke="currentColor">
            <circle cx="100" cy="80" r="74" strokeOpacity=".2" strokeDasharray="3 5" />
            <circle cx="100" cy="80" r="58" strokeOpacity=".22" />
            <circle cx="100" cy="80" r="42" strokeOpacity=".35" fill="#12302e" />
          </g>
          <g fill="currentColor">
            <circle cx="50" cy="51" r="3" /><circle cx="155" cy="99" r="2.5" />
            <circle cx="148" cy="24" r="2" /><circle cx="39" cy="122" r="2" />
          </g>
        </svg>
        <ShieldCheck size={46} strokeWidth={1.7} className="relative text-emerald-300" />
      </div>
      <h3 className="text-2xl font-semibold tracking-tight">Ready to audit</h3>
      <p className="mt-2 text-sm text-slate-400">Paste code or load an example. Run an audit, compare the draft and review its checks before applying.</p>
      <div className="my-7 grid w-full gap-3 text-left min-[500px]:grid-cols-2">
        {features.map(([Icon, label, detail, color]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-white/[.08] bg-white/[.022] p-3.5">
            <span className={`rounded-lg p-2 ${color}`}><Icon size={19} /></span>
            <div>
              <h4 className="text-sm font-medium">{label}</h4>
              <p className="mt-0.5 text-xs text-slate-400">{detail}</p>
            </div>
          </div>
        ))}
      </div>
      <button onClick={onTry} className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/[.06] px-4 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-400/15">
        <Atom size={17} />Try Sample React Slop<ArrowRight size={15} />
      </button>
    </div>
  );
}

function Scores({ result }: { result: AuditResult }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.025] p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-slate-300">Slop Score · lower is better</span>
            <span className="text-2xl text-white font-bold tabular-nums">{result.slopScore}<span className="text-sm font-normal text-slate-400"> / 100</span></span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
            <div className={`h-full ${grades[result.craftGrade]}`} style={{ width: result.slopScore + "%" }}>
              <div className="h-full rounded-full bg-current" />
            </div>
          </div>
        </div>
        <span className={`flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-medium ${grades[result.craftGrade]}`}>
          <strong className="text-base">{scoreLabel(result)}</strong>
        </span>
      </div>
      <h3 className="mt-4 font-semibold">{result.verdictTitle}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">{result.summary}</p>
      <p className="mt-2 text-xs text-slate-300">Coverage / {result.verification?.syntax==="UNSUPPORTED"?"Unsupported dialect":result.incomplete?"Partial":"Static checks only"}. Confidence depends on available types. Runtime behavior untested. Lower penalty scores are better.</p>
      {result.slopScore===0&&!result.incomplete&&<p className="mt-2 text-sm text-cyan-200">No matching issues were detected by the checks that ran. Missing context carries zero points.</p>}
      {result.observations?.map(note=><p key={note} className="mt-2 text-xs text-amber-200">{note}</p>)}
      {result.incomplete?<p className="mt-2 text-sm text-amber-200">Limited Coverage · {result.coverage==="UNSUPPORTED"?"Use a checker for this dialect.":result.language==="python"?"Python type checking is unsupported. Review unresolved bindings manually.":"Resolve syntax or missing declarations to improve coverage."}</p>:<div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-white/10 pt-4">
        <p className="col-span-2 text-xs text-slate-300">Quality estimates · higher means fewer deductions</p>
        {penalties(result.issues).map(([label, points]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between gap-1 text-xs text-slate-300">{label}<span className="font-mono">{Math.max(0,100-points)} / 100</span></div>
            <div className="h-1.5 rounded-full bg-slate-700">
              <div className="h-full rounded-full bg-cyan-400" style={{ width: Math.max(0,100-points) + "%" }} />
            </div>
          </div>
        ))}
      </div>}
    </div>
  );
}

const priority: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

function ActionPlan({ result, onApply }: { result: AuditResult } & Pick<ResultsProps, "onApply">) {
  if (!result.issues.length) return null;

  const steps = [...result.issues]
    .sort((a, b) => priority[a.severity] - priority[b.severity])
    .slice(0, 3);

  return (
    <section className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
          <ListChecks size={17} />Recommended Action Plan
        </h3>
        <button onClick={() => onApply(result.refactoredCode)}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-400 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300">
          <ArrowLeft size={14} />Review fixes
        </button>
      </div>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-200 marker:text-emerald-400">
        {steps.map((issue) => (
          <li key={issue.id}>{issue.fixSuggestion.trim().split(/(?<=[.!?])\s+/, 1)[0]}</li>
        ))}
      </ul>
    </section>
  );
}

function IssueList({ issues,onJump }: { issues: AuditIssue[] } & Pick<ResultsProps,"onJump">) {
  const [query,search]=useState("");
  const [category,choose]=useState("");
  const [feedback,notify]=useState("");
  const [filter, setFilter] = useState<Severity | "all">("all");
  const visible = issues.filter(i=>(filter==="all"||i.severity===filter)&&(!category||i.category===category)&&[i.title,i.rule,i.explanation].join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input className={action} aria-label="Search findings" placeholder="Search findings" value={query} onChange={e=>search(e.target.value)}/>
        <select aria-label="Category" className="rounded-md bg-slate-800 text-xs" value={category} onChange={e=>choose(e.target.value)}><option value="">All categories</option>{[...new Set(issues.map(i=>i.category))].map(c=><option key={c}>{c}</option>)}</select>
        <button className={action} onClick={()=>{search("");choose("");setFilter("all")}}>Reset</button>
      </div><span role="status">{feedback}</span><div className="flex flex-wrap gap-2">
        {(["all", "high", "medium", "low"] as const).map((level) => (
          <button key={level} aria-pressed={filter === level} onClick={() => setFilter(level)}
            className="rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-slate-300 capitalize hover:bg-white/5 aria-pressed:border-emerald-400/30 aria-pressed:bg-emerald-400/10 aria-pressed:text-emerald-300">{level}</button>
        ))}
      </div>
      {!visible.length && <p className="py-6 text-center text-sm text-slate-400">No findings match this view. See coverage for checks that ran.</p>}
      {visible.map((issue) => (
        <article key={issue.id} className="rounded-xl border border-white/10 bg-white/[.02] p-4 text-sm leading-relaxed">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded px-2 py-1 font-semibold capitalize ${severityColors[issue.severity]}`}>{issue.severity}</span>
            {issue.category==="Security"&&<span className="text-xs text-slate-200">{issue.classification==="CONFIRMED PATTERN"?"Pattern confirmed · verify exposure":"Uncertain · review context"}</span>}
            <span className="rounded-full bg-white/5 px-2 py-1 text-slate-300">{issue.category}</span>
            <button className="ml-auto font-mono text-cyan-300" onClick={()=>onJump(issue.line??1)}>{issue.lineHint} ↗</button>
          </div>
          <h4 className="font-bold">{issue.title}</h4>
          <details><summary className="cursor-pointer text-xs text-slate-400">{issue.source} · {issue.classification} · {issue.rule} {issue.semantic!==issue.rule?issue.semantic:""} · +{issue.points}</summary>{issue.explanation}<pre className="overflow-auto">{issue.excerpt}</pre></details>
          <button className="text-xs text-cyan-300" onClick={async()=>{try{await navigator.clipboard.writeText(issue.fixSuggestion);notify("Suggestion copied")}catch{notify("Clipboard unavailable")}}}>Copy suggestion</button>
          <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-emerald-200">
            <strong className="mb-1 flex items-center gap-1.5 text-xs text-emerald-300"><Lightbulb size={14} />Recommended Improvement:</strong>
            {issue.fixSuggestion}
          </div>
        </article>
      ))}
    </div>
  );
}

function CleanCode({ code, onApply,allowed }: { code: string;allowed:boolean } & Pick<ResultsProps, "onApply">) {
  const [copy, setCopy] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopy("copied");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopy("idle"), 2000);
    } catch {
      setCopy("error");
    }
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <button className={action} onClick={copyCode}>
          {copy === "copied" ? <><Check size={14} />Copied!</> : <><Copy size={14} />Copy Clean Code</>}
        </button>
        <button disabled={!allowed} className={action+" disabled:opacity-40"} onClick={() => onApply(code)}><ArrowLeft size={14} />Apply to Editor</button>
      </div>
      {copy === "error" && <p role="alert" className="mb-3 text-sm text-amber-300">Clipboard unavailable. Select the code and copy it manually.</p>}
      <pre className="overflow-x-auto rounded-lg bg-black/25 p-4 font-mono text-xs leading-relaxed text-slate-200">{code}</pre>
    </>
  );
}

function Comparison({ original, cleaned }: { original: string; cleaned: string }) {
  const before = original.split("\n").length;
  const after = cleaned.split("\n").length;
  const delta = after - before;
  return (
    <div className="grid grid-cols-2 gap-2">
      {[original, cleaned].map((source, i) => (
        <div key={i} className="flex min-w-0 flex-col rounded-lg border border-white/10 bg-black/20">
          <div className="flex-1 border-b border-white/10 p-2 text-xs">
            <h4 className={i ? "text-emerald-300" : "text-rose-300"}>{i ? "Proposed code" : "Original code"}</h4>
            <span className="text-slate-400">{i ? after : before} {(i ? after : before) === 1 ? "line" : "lines"}</span>
            {i === 1 && <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 font-mono">{delta > 0 ? "+" : ""}{delta}</span>}
          </div>
          <pre className="h-96 overflow-auto p-3 font-mono text-xs leading-relaxed">{source}</pre>
        </div>
      ))}
    </div>
  );
}

function Report({ result, original, previous, onApply,onVerify,onJump,onRetry,retryLog,retryReady }: Pick<ResultsProps, "original" | "previous" | "onApply" | "onVerify" | "onJump" | "onRetry" | "retryReady" | "retryLog"> & { result: AuditResult }) {
  const [tab, setTab] = useState(0);
  const [excluded,setExcluded]=useState<number[]>([]);
  const [draft,edit]=useState(result.refactoredCode);
  const v=result.verification;
  const changes=tab===2||tab===4?revisions(original,result.refactoredCode):[];
  const edited=draft!==result.refactoredCode;
  const evidence=fixEvidence(v,edited);
  const allowed=evidence.eligible;
  const badge=verificationBadge(result,edited);
  const safety=tab===4?fixSafetySummary(result,edited):undefined;
  const [reviewed,review]=useState(false);
  return (
    <div className="w-full p-3 [overflow-wrap:anywhere] sm:p-5">
      {previous && (
        <div role="status" className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 tabular-nums">
          <span className="font-semibold text-slate-100">Re-audit complete</span>
          <span className="rounded-full border border-cyan-400/40 px-2 py-0.5 font-semibold text-cyan-200">Applied/Re-audited</span>
          <span>Slop Score {previous.slopScore} → <strong className="text-white">{result.slopScore}</strong></span>
          <span>Grade {previous.craftGrade} → <strong className="text-white">{result.craftGrade}</strong></span>
        </div>
      )}
      {v&&<section className="rounded-xl border border-slate-700 bg-[#162033] p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm text-cyan-300">SlopGuard Verify</strong>
        <button onClick={()=>setTab(3)} className={"rounded-full border px-2.5 py-1 text-xs font-semibold "+(allowed?"border-emerald-400/40 text-emerald-200":!edited&&v.changed&&v.status==="FAILED"?"border-rose-400/40 text-rose-200":"border-amber-400/40 text-amber-200")}>{evidence.label} ↗</button></div>
        <p role="status" className="mt-2">{evidence.detail}</p>
        {badge&&<span title="Static verification only; arbitrary runtime behavior is not proven." className={"mt-2 inline-block rounded-full border px-2 py-0.5 font-semibold "+(allowed?"border-emerald-400/40 text-emerald-200":badge==="Rejected"?"border-rose-400/40 text-rose-200":"border-amber-400/40 text-amber-200")}>{badge}</span>}
        {!edited&&<>
        <p className="mt-2">Score {result.slopScore} → {v.score} · {v.resolved.length} resolved · {v.remaining.length} remain · {v.introduced.length} new</p>
        {tab!==3&&<p className="mt-1 text-slate-400">Syntax {v.syntax} · Types {v.types} · {result.mode} review</p>}</>}
      </section>}
      <nav aria-label="Audit views" className="my-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-white/10 text-xs font-medium">
        {["Overview","Findings ("+result.issues.length+")","Proposed Fixes","Verification","Compare","Report","Test Suggestions"].map((label,i)=>
        <button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)} className="border-b-2 border-transparent pb-2 text-slate-400 aria-pressed:border-cyan-300 aria-pressed:text-cyan-300">{label}</button>)}
      </nav>
      {tab===0&&<>
        <Scores result={result}/>
        <details className="my-3 text-sm"><summary className="cursor-pointer text-cyan-300">Score breakdown & coverage</summary>
        <p className="my-2">{scoringExplanation}</p>
        <p>Correctness includes compiler, API and error-handling findings. Maintainability includes unused code, complexity and long lines.</p>
        {result.issues.map(i=><p key={i.id}>{i.category} · {i.title} +{i.points}</p>)}
        <p>Parser and structural rules run on source. JS, TS and React also use compiler diagnostics with selected installed declarations. External versions and runtime behavior remain unverified.</p>
        {result.modules?.map((m,i)=><p key={i}>{m}</p>)}</details>
        <ActionPlan result={result} onApply={()=>setTab(2)}/>
      </>}
      {tab===1&&<IssueList issues={result.issues} onJump={onJump}/>}
      {tab===2&&<div className="space-y-3 text-sm">
        <p>Edit the proposal to keep selected changes. Verify any edits before applying.</p>
        {changes.map((change,i)=>change.fixed?null:<label key={i} className="block rounded-lg border border-slate-700 p-3">
          <input type="checkbox" checked={!excluded.includes(i)} onChange={e=>{
            const next=e.target.checked?excluded.filter(n=>n!==i):[...excluded,i];
            setExcluded(next);review(false);
            edit(changes.map((c,j)=>next.includes(j)?c.old:c.next).join(""));
          }}/> Include change {i+1}
          {change.old&&<pre className="overflow-auto bg-rose-400/5 p-2 text-xs text-rose-200">− {change.old}</pre>}
          {change.next&&<pre className="overflow-auto bg-emerald-400/5 p-2 text-xs text-emerald-200">+ {change.next}</pre>}
        </label>)}
        <p className="text-xs text-slate-400">Changing selection rebuilds the draft and replaces manual edits.</p>
        <textarea className="h-56 w-full rounded-lg bg-black/30 p-3 font-mono text-xs" aria-label="Proposed revision" value={draft} onChange={e=>{edit(e.target.value);review(false)}}/>
        <button className={action} disabled={!draft.trim()} onClick={()=>onVerify(draft)}>Verify candidate</button>
        <label className="block"><input type="checkbox" checked={reviewed} onChange={e=>review(e.target.checked)}/> I reviewed this revision</label>
        {!allowed&&<p className="text-amber-300">Application blocked. Inspect verification or revise the code.</p>}
        <CleanCode code={draft} onApply={onApply} allowed={allowed&&reviewed}/>
      </div>}
      {tab===3&&v&&<div className="space-y-3 text-sm">
        {edited&&<p className="text-amber-200">Evidence below applies only to the last checked revision. Verify the edited draft before applying.</p>}
        <p>{v.changed?"Checked revision":"Original source"} · {fixEvidence(v).label}</p>
        <p>{fixEvidence(v).detail}</p>
        <p>Syntax <span className={v.syntax==="PASSED"?"text-emerald-300":"text-rose-200"}>{v.syntax}</span> · Types <span className={v.types==="PASSED"?"text-emerald-300":"text-amber-200"}>{v.types}</span> · Runtime tests {v.tests}</p>
        {/* Attempt history is rendered once in the Smart Fix panel below. */}
        <Explanation v={{...v,attempts:undefined}} result={result}/>
        <section className="space-y-2 rounded-lg border border-cyan-500/20 bg-cyan-950/20 p-3" aria-label="Smart Fix attempts">
         <h3 className="font-semibold text-cyan-200">Smart Fix Engine</h3>
         <p>Each distinct candidate passes the same compiler and cross-file checks. Application requires your review. Runtime behavior remains unverified.</p>
         {v.attempts?.map((attempt,i)=><div key={attempt.candidateId??i} className="border-t border-white/10 pt-2">
          <p>Attempt {attempt.number??i+1} · {attempt.strategy}</p>
          <p className={attempt.eligible?"text-emerald-300":"text-amber-200"}>{attempt.outcome}{attempt.eligible?" · Eligible for review":""} · {attempt.resolved??0} resolved · {attempt.remaining} remaining · {attempt.introduced} new</p>
          <p className="text-xs text-slate-300">{attempt.reason}</p>
         </div>)}
        </section>
        {process.env.NEXT_PUBLIC_STATIC_ONLY!=="1"&&<div className="space-y-2">
         <p className="text-xs text-slate-300">Each retry sends the active file after privacy checks and rule references. Charges may apply. Select AI mode and enter your key. Maximum three retries per revision.</p>
         <button className={action} disabled={!retryReady||retryLog.length>=3} onClick={onRetry}>Retry with AI</button>
         {retryLog.map((entry,i)=><p key={i}>AI retry {i+1}/3 · {entry}</p>)}
         {retryLog.length>=3&&<p>Retry limit reached. Review manually.</p>}
        </div>}
        <p>Static review only. Check behavior with trusted tests before merging.</p>
        <p className="text-amber-300">{v.warning} Runtime behavior, external packages and AI suggestions are unverified.</p>
        {Object.entries({Resolved:v.resolved,Remaining:v.remaining,New:v.introduced}).map(([label,list])=><section key={label}><h3 className="font-semibold">{label} ({list.length})</h3>{list.map((s,i)=><p key={i}>{s}</p>)}</section>)}</div>}
      {tab===6&&<Suggestions result={result}/>}
      {tab===4&&<>
        <section aria-label="Fix safety explanation" className={"mb-3 rounded-lg border p-3 text-xs "+(allowed?"border-emerald-500/30 bg-emerald-950/20 text-emerald-200":"border-amber-500/30 bg-amber-950/20 text-amber-200")}>
          <h3 className="font-semibold">{safety?.title}</h3>
          <p className="mt-1 leading-relaxed">{safety?.detail}</p>
        </section>
        <Comparison original={original} cleaned={draft}/>
      </>}
      {tab===5&&<div id="print-report"><button className={action} onClick={()=>exportReport(result,true)}>Export JSON</button> <button className={action} onClick={()=>window.print()}>Print / Save PDF</button><pre className="mt-4 whitespace-pre-wrap text-xs">{reportText(result)}</pre></div>}
    </div>
  );
}

export default function AuditResultsPane({ result, original, previous, isLoading, onTry, onApply,onVerify,onJump,onRetry,retryLog,retryReady }: ResultsProps) {
  return (
    <section aria-label="Audit results" aria-busy={isLoading} className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10141d]">
      <div className="flex min-h-15 shrink-0 flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2 sm:px-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold sm:text-base"><ChartNoAxesColumn className="text-emerald-300" size={20} />Audit Results</h2>
        {!isLoading && result ? (
          <>
            {result.isDemoResult && <span className="rounded-full bg-cyan-400/10 px-2 py-1 text-[11px] text-cyan-300">Server static</span>}
            <button onClick={() => exportReport(result)} className={action + " ml-auto"}><Download size={14} />Export Report (.md)</button>
          </>
        ) : (
          <span role="status" className="ml-auto flex items-center gap-2 text-xs text-slate-400">
            <span className={`size-1.5 rounded-full ${isLoading ? "animate-pulse bg-emerald-300" : "bg-slate-500"}`} />
            {isLoading ? (previous ? "Re-auditing applied code…" : "Auditing") : "Awaiting audit"}
          </span>
        )}
      </div>
      <div key={isLoading ? "loading" : "results"} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <details className="m-3 shrink-0 rounded-lg border border-slate-700 bg-white/[.025] p-3 text-xs text-slate-300">
          <summary className="cursor-pointer font-semibold text-cyan-300">Safety &amp; Limitations</summary>
          <div className="mt-2 space-y-2 leading-relaxed">
            <p>Source is sent to server-side static analysis in isolated workers with resource limits and deadlines. Uploaded programs are not executed; worker isolation is not proof that a program is safe.</p>
            <p>Eligible corrections require explicit approval. Unverified corrections cannot auto-apply. Undo apply restores the preceding workspace; Restore original returns to the loaded source snapshot, replacing current edits.</p>
            <p>Internal safely fixable cohort: 8/8 accepted. Negative controls: 10/10 remained ineligible. Declaration controls: 12/24 accepted. Reproducible original strict benchmark: 1/22 accepted. Historical record: 5/22; discrepancy cause: Not Recorded.</p>
            <p>Zero introduced diagnostics on tested accepted fixes. These are separate development/replay cohorts, not general accuracy estimates. General correctness and arbitrary runtime behavior remain unproven.</p>
          </div>
        </details>
        {isLoading ? (
          <div className="space-y-4 p-5 motion-safe:animate-pulse">
            {[1, 2, 3].map((id) => (
              <div key={id} className="space-y-4 rounded-xl border border-white/10 p-5">
                <div className="h-6 w-1/3 rounded bg-white/10" />
                <div className="h-3 rounded bg-white/5" />
                <div className="h-3 w-3/4 rounded bg-white/5" />
                <div className="h-12 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : result ? <Report key={result.verification?.candidateId??result.analyzedAt??original} onRetry={onRetry} retryLog={retryLog} retryReady={retryReady} onVerify={onVerify} onJump={onJump} result={result} original={original} previous={previous} onApply={onApply} /> : <EmptyState onTry={onTry} />}
      </div>
    </section>
  );
}
