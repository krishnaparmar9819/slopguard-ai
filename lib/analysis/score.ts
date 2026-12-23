import type { AuditIssue, CraftGrade } from "@/types/audit";
export function grade(score: number): CraftGrade {
  if (score <= 15) return "S";
  if (score <= 30) return "A";
  if (score <= 50) return "B";
  if (score <= 75) return "C";
  return "D";
}


export function score(issues: AuditIssue[]) {
  const counts = new Map<string, number>();
  let total = 0;
  for (const issue of issues) {
    const key = issue.rule ?? issue.title;
    const n = (counts.get(key) ?? 0) + 1;
    counts.set(key,n);
    const uncertain=issue.category==="Unresolved import"||issue.category==="Missing declaration";
    issue.points=uncertain?0:Math.max(({high:8,medium:4,low:1}[issue.severity]),Math.round(({high:24,medium:12,low:5}[issue.severity])/n));
    total += issue.points;
  }
  return Math.min(100,total);
}
