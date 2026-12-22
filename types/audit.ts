export type Severity = "high" | "medium" | "low";
export type CraftGrade = "S" | "A" | "B" | "C" | "D";
export type SupportedLanguage = "typescript" | "javascript" | "python" | "react";

export interface AuditIssue {
  id: string;
  severity: Severity;
  category:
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
