"use client";

import { useState } from "react";
import Image from "next/image";
import {Eye, EyeOff, KeyRound} from "lucide-react";
export default function Header({apiKey,onKeyChange,mode,onMode,onRun,busy}:{
 apiKey:string;onKeyChange:(v:string)=>void;mode:string;onMode:(v:string)=>void;onRun:()=>void;busy:boolean
}){
  const [visible, setVisible] = useState(false);

  return (
    <header className="border-b border-white/10 bg-[#10141d]">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-4 px-4 py-4 sm:px-6 xl:gap-7 xl:px-8">
        <h1 className="flex items-center gap-2 whitespace-nowrap text-xl font-bold tracking-tight">
          <Image src="/logo.png" alt="SlopGuard AI" width={2172} height={724}
            preload className="h-12 w-[200px] shrink-0 rounded-md object-cover sm:w-[220px]" />
          <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] font-normal tracking-normal text-slate-400">v1.0</span>
        </h1>

        <p className="hidden text-xs text-slate-400 xl:block">Review changes before you apply them.</p>
        <select aria-label="Analysis mode" className="ml-auto rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm" value={mode} onChange={e=>onMode(e.target.value)}>
        <option value="static">Static Analysis · server</option>
        {process.env.NEXT_PUBLIC_STATIC_ONLY!=="1"&&<><option value="ai">AI-Assisted Analysis</option><option value="combined">Combined Analysis</option></>}</select>
        {mode!=="static"&&<div className="relative flex w-full items-center sm:w-60 xl:w-64">
          <KeyRound size={15} className="pointer-events-none absolute left-3 text-slate-400" />
          <input aria-label="OpenAI API Key" type={visible ? "text" : "password"} autoComplete="off"
            spellCheck={false} autoCapitalize="none" value={apiKey} onChange={(e) => onKeyChange(e.target.value)}
            placeholder="OpenAI API Key (sk-...)"
            className="h-9.5 w-full rounded-lg border border-white/10 bg-[#0a0d14] pl-9 pr-10 text-[13px] outline-none placeholder:text-slate-500 focus:border-emerald-300/60" />
          <button className="absolute right-0 p-2.5 text-slate-400 hover:text-white" aria-label={visible ? "Hide API key" : "Show API key"} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
}
        <button disabled={busy} onClick={onRun} className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950">Run Audit</button>
        {mode==="static"&&process.env.NEXT_PUBLIC_STATIC_ONLY!=="1"&&<p className="text-xs text-slate-300">Server checks all open files. Remove secrets first. Uploaded programs never run.</p>}
        {process.env.NEXT_PUBLIC_STATIC_ONLY==="1"&&<p className="w-full text-xs text-cyan-100">Public demo · Audits send all open files to the server. Use sample or public code only. Remove secrets and personal data first.</p>}
        {mode!=="static"&&<p className="w-full text-right text-xs text-amber-300">Run sends the active file to OpenAI after confirmation. Apply uses static analysis. Remove secrets first. Redaction is best effort. Charges may apply.</p>}
      </div></header>
  );
}
