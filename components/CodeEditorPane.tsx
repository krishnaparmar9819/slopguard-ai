"use client";

import { useMemo, useRef, type KeyboardEvent } from "react";
import { ChevronDown, CodeXml, LoaderCircle, Play, Trash2 } from "lucide-react";
import type { SupportedLanguage } from "@/types/audit";

interface EditorProps {
  code: string;
  language: SupportedLanguage;
  isLoading: boolean;
  onCode: (code: string) => void;
  onLanguage: (language: SupportedLanguage) => void;
  onRun: () => void;
}

const keywords = /^(import|from|export|default|function|const|let|var|return|if|else|async|await|try|catch|finally|throw|new|type|interface|class|extends|def|for|in|except|pass|raise|as|with|and|or|not|yield|=>)$/;
const values = /^(true|false|null|undefined|any|boolean|string|number|None|True|False|\d+)$/;

// Render tokens as text nodes so pasted source is never interpreted as HTML.
function highlight(code: string, language: SupportedLanguage) {
  const pattern = language === "python"
    ? /#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\w+\b/g
    : /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`\n]*`|=>|\b\w+\b/g;
  const nodes = [];
  let cursor = 0;
  for (const match of code.matchAll(pattern)) {
    const token = match[0];
    const index = match.index;
    const end = index + token.length;
    const color = /^[#\/]/.test(token) ? "text-slate-500"
      : /^['"`]/.test(token) ? "text-emerald-300"
      : keywords.test(token) ? "text-violet-300"
      : values.test(token) ? "text-orange-300"
      : code[end] === "(" || /^[A-Z]/.test(token) ? "text-sky-300"
      : undefined;
    if (!color) continue;
    nodes.push(code.slice(cursor, index), <span key={index} className={color}>{token}</span>);
    cursor = end;
  }
  nodes.push(code.slice(cursor));
  return nodes;
}

export default function CodeEditorPane({ code, language, isLoading, onCode, onLanguage, onRun }: EditorProps) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const mirror = useRef<HTMLPreElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const highlighted = useMemo(() => highlight(code, language), [code, language]);
  const count = code.split("\n").length;

  function indent(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const input = event.currentTarget;
    input.setRangeText("  ", input.selectionStart, input.selectionEnd, "end");
    onCode(input.value);
  }

  return (
    <section aria-label="Code editor" className="flex h-[55dvh] min-h-[340px] lg:min-h-[440px] min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10141d] lg:h-full">
      <div className="flex min-h-15 shrink-0 flex-wrap items-center gap-2 py-2 border-b border-white/10 px-3 sm:gap-4 sm:px-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold sm:text-base"><CodeXml size={20} className="text-emerald-300" />Code Editor</h2>
        <div className="relative flex items-center">
          <select aria-label="Language" value={language} onChange={(e) => onLanguage(e.target.value as SupportedLanguage)}
            className="appearance-none rounded-md border border-white/10 bg-[#1a202c] py-1.5 pl-2.5 pr-7 text-xs text-slate-200">
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
            <option value="react">React</option>
            <option value="python">Python</option>
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2 text-slate-400" />
        </div>
        <span className="rounded-md bg-white/5 px-1.5 py-1 font-mono text-[11px] text-slate-400 sm:text-xs">{count} {count === 1 ? "line" : "lines"}</span>
        <button className="ml-auto flex items-center gap-1.5 text-[13px] text-slate-400 hover:text-rose-300" onClick={() => { onCode(""); editor.current?.focus(); }}>
          <Trash2 size={15} />Clear
        </button>
      </div>

      <div className="flex min-h-0 flex-1 bg-[#0d111a] font-mono text-sm leading-relaxed [font-variant-ligatures:none]">
        <div aria-hidden="true" className="w-11 shrink-0 select-none overflow-hidden border-r border-white/5 text-right text-slate-500 sm:w-14">
          <div ref={gutter} className="whitespace-pre py-4 pr-3 sm:pr-4">{Array.from({ length: count }, (_, i) => i + 1).join("\n")}</div>
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <pre ref={mirror} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-max p-4 font-mono text-sm leading-relaxed whitespace-pre text-slate-200">{highlighted}{"\n"}</pre>
          <textarea ref={editor} value={code} wrap="off" aria-label="Code to audit" spellCheck={false}
            autoCorrect="off" autoCapitalize="none" onKeyDown={indent} onChange={(e) => onCode(e.target.value)}
            placeholder="Paste your code here…"
            onScroll={({ currentTarget }) => {
              if (mirror.current) {
                mirror.current.style.transform = `translate(-${currentTarget.scrollLeft}px, -${currentTarget.scrollTop}px)`;
              }
              if (gutter.current) gutter.current.style.transform = `translateY(-${currentTarget.scrollTop}px)`;
            }}
            className="absolute inset-0 size-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed whitespace-pre text-transparent caret-emerald-300 outline-none placeholder:text-slate-500 selection:bg-sky-400/30 focus:ring-1 focus:ring-emerald-300/15 focus:ring-inset" />
        </div>
      </div>

      <div className="border-t border-white/10 p-4 sm:px-5">
        <button aria-label="Run Slop Audit" aria-keyshortcuts="Control+Enter Meta+Enter" onClick={onRun} disabled={isLoading} className="relative flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 text-[15px] font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-70">
          {isLoading ? <><LoaderCircle className="animate-spin" size={18} /> Auditing Code...</> : <><Play size={16} fill="currentColor" /> Run Slop Audit</>}
          <kbd className="absolute right-3 hidden rounded-md border border-black/10 bg-black/[.06] px-2 py-1 font-mono text-[11px] font-medium sm:block">Ctrl + Enter</kbd>
        </button>
      </div>
    </section>
  );
}
