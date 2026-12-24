export const credentialPattern=/\b(?:sk-[\w-]{8,}|sk_(?:live|test)_[\w-]{8,}|ghp_[\w-]{8,}|github_pat_[\w-]+|(?:AKIA|ASIA)[A-Z0-9]{16})|\b[a-z][\w+.-]*:\/\/[^/\s:@]+:[^@/\s]+@/i;
export function redact(value:string){
 return value.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,"[private key removed]")
   .replace(new RegExp(credentialPattern.source,"gi"),"[credential removed]")
   .replace(/\bBearer\s+[\w.~-]{6,}/gi,"Bearer [removed]")
   .replace(/([\w-]*(?:password|passwd|secret(?:[_-]?key)?|token|api[_-]?key|authorization|credential|access[_-]?key)["']?\s*\]?\s*(?::\s*(?:str|string)\s*)?[:=]\s*)(["'\x60])((?:\\.|(?!\2)[^\\\r\n])+)\2/gi,"$1$2[redacted]$2")
   .replace(/[\w.+-]+@[\w.-]+\.\w+/g,"[email removed]");
}
export function validWorkspacePath(path:string){
 const parts=path.split("/");
 return path.length<=240&&parts.length<=13&&parts.every(part=>
  part.length<=80&&/^(?:(?:\([\w-]+\)|\(\.\)|\(\.\.\)|\(\.\.\.\))*[\w-][\w.-]*|@[\w-]+|(?:\(\.\)|\(\.\.\)|\(\.\.\.\))*\[\[?(?:\.\.\.)?[\w-]+\]\]?(?:\.[\w]+)?|\([\w-]+\))$/.test(part)&&
  !/^(node_modules|dist|build|coverage|venv|credentials?|secrets?|passwords?|tokens?|env)$/i.test(part));
}
export function validFile(path:string){
 const name=path.split("/").at(-1)!;
 return validWorkspacePath(path)&&/\.(?:[jt]sx?|py)$/.test(name)&&
  !/^(?:(?:credentials?|secrets?|passwords?|tokens?|env|private[._-]?key)\.)|\.d\.ts$/i.test(name);
}
