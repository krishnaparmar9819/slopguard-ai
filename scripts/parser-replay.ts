import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync,writeFileSync} from "node:fs";
import {parse,version} from "acorn";
import {verify} from "../lib/analysis/engine";

const hash=(s:Buffer|string)=>createHash("sha256").update(s).digest("hex");
const digest=(path:string)=>hash(readFileSync(path));
const original=readFileSync("docs/parser-freeze.json");
const baseline=readFileSync("docs/parser-results.json");
if(hash(original)!=="d04e7411904415a1d1625e471e5f1eebedeeba2116f76dc13c7c66ebb9c81653"||
   hash(baseline)!=="ee4015f77c526786f5fdd4ceb2310c1ab1761c09d32da3f92e3ca32ac043dae9")
 throw Error("Original benchmark changed");
const frozen: {archive:string;cases:{path:string;sha256:string;invalid:boolean}[]}=JSON.parse(original.toString());
const prior: {rows:{sha256:string;detected:string}[]}=JSON.parse(baseline.toString());
const zip=process.argv[2];
if(digest(zip)!==frozen.archive)throw Error("Archive hash mismatch");
const data:Record<string,string>=JSON.parse(execFileSync("python",["-c",`
import sys,json,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
 print(json.dumps({p:z.read(n).decode("utf8") for n in z.namelist()
   if (p:=n.partition("/")[2]).startswith(("pass/","fail/")) and p.endswith(".js")}))
`,zip],{encoding:"utf8",maxBuffer:16000000}));

// Retrospective error grouping only. No labels or paths enter the analyzer.
function reason(code:string,fp:boolean){
 if(fp)return /<!--|-->/.test(code)?"HTML-style script comments":"Contextual let";
 try{parse(code,{ecmaVersion:"latest",sourceType:"script"});return "Modern script accepted"}
 catch(error){
  if(!(error instanceof SyntaxError))throw error;
  const m=error.message;
  if(/yield|reserved|lexically bound/.test(m))return "Contextual keywords";
  if(/rest element/.test(m))return "Rest placement";
  if(/getter|setter/i.test(m))return "Accessor parameters";
  if(/rvalue|specifying default/.test(m))return "Assignment target";
  if(/Shorthand|initialization value/.test(m))return "Binding and cover grammar";
  if(/loop variable/.test(m))return "Loop initializer";
  if(/import|export/.test(m))return "Module syntax";
  if(/return|throw|default clauses/.test(m))return "Statement context";
  if(/meta property|super/.test(m))return "Meta properties and super";
  if(/declared/.test(m))return "Duplicate binding";
  return "Unexpected token or declaration placement";
 }
}
const hashes=Object.fromEntries(["package-lock.json","lib/privacy.ts","scripts/parser-replay.ts",
 ...readdirSync("lib/analysis").filter(n=>n.endsWith(".ts")).sort().map(n=>"lib/analysis/"+n)].map(p=>[p,digest(p)]));
const tally:Record<string,number>={};
let tp=0,tn=0,fp=0,fn=0;
const rows=frozen.cases.map(({path,sha256,invalid},i)=>{
 const code=data[path],old=prior.rows[i];
 if(hash(code)!==sha256||old.sha256!==sha256)throw Error("Case mismatch");
 const verdict=verify({"case.js":code},"case.js","javascript",code).verification?.syntax;
 if(verdict!=="PASSED"&&verdict!=="FAILED")throw Error("Missing verdict");
 const detected=verdict==="FAILED";
 if(detected&&invalid)tp++;
 else if(detected)fp++;
 else if(invalid)fn++;
 else tn++;
 const category=(old.detected==="FAILED")!==invalid?(invalid?"FN ":"FP ")+reason(code,!invalid):undefined;
 if(category)tally[category]=(tally[category]??0)+1;
 return {sha256,category,verdict};
});
const metrics={tp,tn,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),accuracy:(tp+tn)/rows.length};
console.log({metrics,tally});
writeFileSync(process.argv[3]||"docs/parser-replay.json",JSON.stringify({
 freeze:hash(original),baseline:hash(baseline),acorn:version,hashes,metrics,tally,rows
},null,2)+"\n",{flag:"wx"});
