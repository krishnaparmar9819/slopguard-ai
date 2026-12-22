"use client";

import { useState } from "react";
import { Atom, Braces, Eye, EyeOff, Hexagon, KeyRound, ShieldCheck } from "lucide-react";
import { SAMPLE_PRESETS } from "@/lib/samples";
import type { SamplePreset } from "@/types/audit";

interface HeaderProps {
  code: string;
  apiKey: string;
  demoMode: boolean;
  onPreset: (preset: SamplePreset) => void;
  onKeyChange: (key: string) => void;
  onToggle: () => void;
}

const samples = {
  react: ["React", Atom, "text-sky-300"],
  typescript: ["Node.js", Hexagon, "text-lime-400"],
  javascript: ["JavaScript", Braces, "text-yellow-300"],
  python: ["Python", Braces, "text-amber-300"],
} as const;

export default function Header({ code, apiKey, demoMode, onPreset, onKeyChange, onToggle }: HeaderProps) {
  const [visible, setVisible] = useState(false);

  return (
    <header className="border-b border-white/10 bg-[#10141d]">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-4 px-4 py-4 sm:px-6 xl:gap-7 xl:px-8">
        <h1 className="flex items-center gap-2 whitespace-nowrap text-xl font-bold tracking-tight">
          <ShieldCheck className="size-8 text-emerald-300" strokeWidth={2.2} />
          <span>SlopGuard <span className="text-emerald-300">AI</span></span>
          <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] font-normal tracking-normal text-slate-400">v1.0</span>
        </h1>

        <div className="order-3 flex w-full items-center gap-2 text-xs min-[1100px]:order-none min-[1100px]:w-auto min-[1100px]:border-l min-[1100px]:border-white/10 min-[1100px]:pl-5 xl:pl-7">
          <span className="mr-1 hidden text-sm text-slate-400 min-[400px]:inline">Samples</span>
          {SAMPLE_PRESETS.map((preset) => {
            const [label, Icon, color] = samples[preset.language];
            return (
              <button key={preset.id} title={preset.label} onClick={() => onPreset(preset)}
                aria-pressed={code === preset.sloppyCode}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.035] px-2.5 py-2 font-medium text-slate-200 hover:bg-white/10 aria-pressed:border-sky-400/40 aria-pressed:bg-sky-400/10 sm:px-3 sm:text-[13px]">
                <Icon size={16} className={color} />{label}
              </button>
            );
          })}
        </div>

        <button role="switch" aria-checked={demoMode} onClick={onToggle}
          className="ml-auto flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-200 sm:text-sm">
          Demo Mode
          <span className={`flex h-5 w-9 rounded-full p-[3px] transition-colors ${demoMode ? "bg-emerald-400" : "bg-slate-600"}`}>
            <span className={`size-3.5 rounded-full bg-white shadow transition-transform ${demoMode ? "translate-x-4" : ""}`} />
          </span>
        </button>

        <div className="relative flex w-full items-center sm:w-60 xl:w-64">
          <KeyRound size={15} className="pointer-events-none absolute left-3 text-slate-400" />
          <input aria-label="OpenAI API Key" type={visible ? "text" : "password"} autoComplete="off"
            spellCheck={false} autoCapitalize="none" value={apiKey} onChange={(e) => onKeyChange(e.target.value)}
            placeholder="OpenAI API Key (sk-...)"
            className="h-9.5 w-full rounded-lg border border-white/10 bg-[#0a0d14] pl-9 pr-10 text-[13px] outline-none placeholder:text-slate-500 focus:border-emerald-300/60" />
          <button className="absolute right-0 p-2.5 text-slate-400 hover:text-white" aria-label={visible ? "Hide API key" : "Show API key"} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
}
