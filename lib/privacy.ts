export const credentialPattern=/\b(?:sk-[\w-]{8,}|sk_(?:live|test)_[\w-]{8,}|ghp_[\w-]{8,}|github_pat_[\w-]+|AKIA[A-Z0-9]{16})|\b[a-z][\w+.-]*:\/\/[^/\s:@]+:[^@/\s]+@/i;
export function redact(value:string){
 return value.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,"[private key removed]")
   .replace(new RegExp(credentialPattern.source,"gi"),"[credential removed]")
   .replace(/\bBearer\s+[\w.~-]{6,}/gi,"Bearer [removed]")
   .replace(/([\w-]*(?:password|passwd|secret|token|api[_-]?key|authorization|credential|access[_-]?key)["']?\s*(?::\s*(?:str|string)\s*)?[:=]\s*)(["'\x60])([^"'\x60\r\n]+)\2/gi,"$1$2[redacted]$2")
   .replace(/[\w.+-]+@[\w.-]+\.\w+/g,"[email removed]");
}
export const validFile=(name:string)=>/^[\w-][\w.-]{0,79}\.(?:[jt]sx?|py)$/.test(name)&&
 !/^(?:(?:credentials?|secrets?|passwords?|tokens?|env|private[._-]?key)\.|lib\.)|\.d\.ts$/i.test(name);
