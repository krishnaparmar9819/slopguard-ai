export function redact(value: string) {
  return value.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,"[private key removed]")
    .replace(/\b(?:sk-|ghp_|github_pat_|AKIA)[\w-]{4,}|Bearer\s+\S+/gi,"[credential removed]")
    .replace(/((?:password|passwd|secret|token|api[_-]?key|authorization)["']?\s*[:=]\s*)(?:"[^"\n]*"|'[^'\n]*'|[^\s,;]+)/gi,"$1[redacted]")
    .replace(/[\w.+-]+@[\w.-]+\.\w+/g,"[email removed]");
}
export const validFile = (name:string) => /^[\w-][\w.-]{0,79}\.(?:[jt]sx?|py)$/.test(name) && !/credential|secret|password|private.key|^env\.|\.d\.ts$|^lib\./i.test(name);
