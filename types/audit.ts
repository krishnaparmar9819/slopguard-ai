export type Severity = "high" | "medium" | "low";
export type CraftGrade = "Unrated" | "S" | "A" | "B" | "C" | "D";
export type SupportedLanguage = "typescript" | "javascript" | "python" | "react";

export interface AuditIssue {
  classification?:string;
  semantic?:string;
  file?: string;
  line?: number;
  endLine?: number;
  column?: number;
  rule?: string;
  source?: string;
  points?: number;
  excerpt?: string;
  id: string;
  severity: Severity;
  category:
    | "Syntax error" | "Type mismatch" | "Missing property" | "Incorrect arguments" | "Invalid export"
    | "Unresolved import" | "Missing declaration" | "Unused variable" | "Unused import" | "Runtime concern"
    | "Hallucination"
    | "Over-Engineering"
    | "Security"
    | "Dead Code"
    | "Error Handling"
    | "Performance";
  lineHint: string;
  title: string;
  explanation: string;
  fixSuggestion: string;
}

export interface AuditMetrics {
  readability: number;
  security: number;
  maintainability: number;
  idiomaticCraft: number;
}

export interface AuditResult {
  slopScore: number;
  craftGrade: CraftGrade;
  verdictTitle: string;
  summary: string;
  metrics: AuditMetrics;
  issues: AuditIssue[];
  refactoredCode: string;
  analyzedAt?:string;
  files?:string[];
  language?:SupportedLanguage;
  mode?: string;
  quality?: Record<string,number>;
  imports?: string[];
  modules?:string[];
  incomplete?:boolean;
  coverage?:"STATIC"|"PARTIAL"|"UNSUPPORTED";
  observations?:string[];
  pythonParsers?:{syntax:"CPython"|"Lezer";cpythonVersion?:string;lezerVersion:string};
  suggestions?:string;
  verification?: Verification;
  isDemoResult?: boolean;
}

export interface SamplePreset {
  id: string;
  label: string;
  language: SupportedLanguage;
  description: string;
  sloppyCode: string;
  demoResult: AuditResult;
}
export interface Verification {
  typeChecker?:string;
  changed?:boolean;
  compilerDiagnostics?:number;
  downstreamRegressions?:number;
  decision?:"manual-review-required"|"eligible-for-review"|"no-change";
  candidateId?:string;
  attempts?:{strategy:string;outcome:string;remaining:number;introduced:number;reason:string;
    number?:number;candidateId?:string;eligible?:boolean;syntax?:string;types?:string;resolved?:number}[];
  unknown?:string[];
  evidence?:string[];
  status: string;
  score: number;
  resolved: string[];
  remaining: string[];
  introduced: string[];
  syntax: string;
  types: string;
  tests: string;
  warning: string;
}
