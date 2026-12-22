"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CircleAlert, X } from "lucide-react";
import Header from "@/components/Header";
import CodeEditorPane from "@/components/CodeEditorPane";
import AuditResultsPane from "@/components/AuditResultsPane";
import { SAMPLE_PRESETS } from "@/lib/samples";
import type { AuditResult, SamplePreset, SupportedLanguage } from "@/types/audit";

const reactSample = SAMPLE_PRESETS.find((preset) => preset.language === "react")!;

export default function Home() {
  const [code, setCode] = useState(reactSample.sloppyCode);
  const [language, setLanguage] = useState<SupportedLanguage>(reactSample.language);
  const [apiKey, setApiKey] = useState("");
  const [demoMode, setDemoMode] = useState(true);
  const [audit, setAudit] = useState<{ result: AuditResult; original: string } | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);
  const [previous, setPrevious] = useState<Pick<AuditResult, "slopScore" | "craftGrade">>();
  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!applied) return;
    const timer = setTimeout(() => setApplied(false), 2000);
    return () => clearTimeout(timer);
  }, [applied]);

  function updateEditor(source: string, nextLanguage = language) {
    active.current?.abort();
    active.current = null;
    setLoading(false);
    setApplied(false);
    setPrevious(undefined);
    setAudit(null);
    setError("");
    setCode(source);
    setLanguage(nextLanguage);
  }

  function loadPreset(preset: SamplePreset) {
    updateEditor(preset.sloppyCode, preset.language);
  }

  const runAudit = useCallback(async (source: string, selected: SupportedLanguage, before?: AuditResult) => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setApplied(!!before);
    setPrevious(before && { slopScore: before.slopScore, craftGrade: before.craftGrade });
    setLoading(true);
    setAudit(null);
    setError("");
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: source, language: selected, demoMode, apiKey: demoMode ? undefined : apiKey }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Audit failed. Please try again.");
        return;
      }
      setAudit({ result: data, original: source });
    } catch {
      if (!controller.signal.aborted) setError("Could not reach the audit service. Please try again.");
    } finally {
      if (active.current === controller) {
        active.current = null;
        setLoading(false);
      }
    }
  }, [apiKey, demoMode]);

  function onApplyRefactoredCode(clean: string) {
    if (!audit || active.current) return;
    setCode(clean);
    void runAudit(clean, language, audit.result);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        if (!event.repeat) void runAudit(code, language);
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [code, language, runAudit]);

  useEffect(() => () => active.current?.abort(), []);

  return (
    <div className="flex min-h-dvh flex-col bg-[#090c13] font-sans [color-scheme:dark] [scrollbar-color:#334155_transparent] [scrollbar-width:thin] lg:h-dvh lg:min-h-[620px] [&_button]:cursor-pointer [&_button]:transition-colors [&_button:disabled]:cursor-wait [&_select]:cursor-pointer">
      <Header code={code} apiKey={apiKey} demoMode={demoMode} onPreset={loadPreset}
        onToggle={() => { setDemoMode(!demoMode); setError(""); }}
        onKeyChange={(key) => {
          setApiKey(key);
          if (!key.trim()) setDemoMode(true);
          else if (/^sk-\S+/.test(key.trim())) setDemoMode(false);
          setError("");
        }} />
      <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col gap-4 p-4 sm:p-6 lg:min-h-0 xl:px-8">
        {applied && (
          <div role="status" className="pointer-events-none fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950 px-4 py-2 text-sm font-medium whitespace-nowrap text-emerald-200 shadow-lg">
            <Check size={16} />Applied to Editor!
          </div>
        )}
        {error && (
          <div role="alert" className="flex items-center gap-3 rounded-lg border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            <CircleAlert size={18} className="shrink-0" />{error}
            <button aria-label="Dismiss error" className="ml-auto" onClick={() => setError("")}><X size={18} /></button>
          </div>
        )}
        <div className="grid flex-1 gap-5 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-1 xl:gap-6">
          <CodeEditorPane code={code} language={language} isLoading={isLoading}
            onCode={updateEditor} onLanguage={(next) => updateEditor(code, next)}
            onRun={() => runAudit(code, language)} />
          <AuditResultsPane result={audit?.result ?? null} original={audit?.original ?? ""} isLoading={isLoading}
            onTry={() => { loadPreset(reactSample); void runAudit(reactSample.sloppyCode, reactSample.language); }}
            previous={previous} onApply={onApplyRefactoredCode} />
        </div>
      </main>
    </div>
  );
}
