import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {existsSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import ts from "typescript";
import {verify} from "../lib/analysis/engine";

const revision="0e808c74fbec780646434cad17bb22dc52461003";
const archive="3f1a4ba85719b93f53f131d9489fd966feb7bc35938e48a7fa79e19a620839c2";
const hash=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const zip=process.argv[2];
if(!zip||hash(readFileSync(zip))!==archive)throw Error("Supply the pinned TC39 zip");
// Read bytes as data only. No extraction, imports or execution of corpus files.
const corpus:Record<string,string>=JSON.parse(execFileSync("python",["-c",String.raw`
import json,sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
 print(json.dumps({p:z.read(n).decode('utf8') for n in z.namelist()
  if (p:=n.partition('/')[2])=='licenses.md' or
  (p.startswith(('pass/','fail/')) and p.endswith('.js'))}))
`,zip],{encoding:"utf8",maxBuffer:16000000}));
const license=new Map<string,string>();
let group="";
for(const line of corpus["licenses.md"].split(/\r?\n/)){
 if(line.startsWith("## "))group=line.slice(3);
 if(line.startsWith("* "))license.set(line.slice(2).trim(),group);
}
delete corpus["licenses.md"];
function shape(source:string){
 const scanner=ts.createScanner(ts.ScriptTarget.Latest,true,ts.LanguageVariant.Standard,source);
 const tokens:number[]=[];
 for(let t=scanner.scan();t!==ts.SyntaxKind.EndOfFileToken;t=scanner.scan())tokens.push(t);
 return tokens.join(",");
}
const prior=new Set<string>();
function index(value:unknown){
 if(typeof value==="string")prior.add(shape(value));
 else if(value&&typeof value==="object")Object.values(value).forEach(index);
}
const inputs=["lib/samples.ts",...["tests","docs"].flatMap(dir=>readdirSync(dir)
 .filter(n=>dir==="tests"?/\.(ts|json)$/.test(n):/^(?!parser-).*\.json$/.test(n)).map(n=>dir+"/"+n))];
for(const path of inputs){
 const text=readFileSync(path,"utf8");
 if(path.endsWith(".json"))index(JSON.parse(text));
 else{
  function visit(n:ts.Node){
   if(ts.isStringLiteralLike(n))index(n.text);
   ts.forEachChild(n,visit);
  }
  visit(ts.createSourceFile(path,text,ts.ScriptTarget.Latest));
 }
}
const exclusions={unlicensed:0,unsupported:0,prior:0,duplicate:0,conflict:0};
const groups=new Map<string,string[]>();
for(const [path,code] of Object.entries(corpus)){
 if(!license.has(path)){exclusions.unlicensed++;continue}
 const key=shape(code);
 if(!key||code.length>20000||code.includes("\0")||path.endsWith(".module.js")){exclusions.unsupported++;continue}
 if(prior.has(key)){exclusions.prior++;continue}
 const paths=groups.get(key)??[];
 paths.push(path);
 groups.set(key,paths);
}
const cases=[];
for(const [key,paths] of groups){
 if(new Set(paths.map(p=>p.split("/")[0])).size>1){exclusions.conflict+=paths.length;continue}
 exclusions.duplicate+=paths.length-1;
 const path=paths.sort((a,b)=>hash(a).localeCompare(hash(b)))[0];
 cases.push({path,origin:license.get(path),sha256:hash(corpus[path]),shape:hash(key),invalid:path.startsWith("fail/")});
}
cases.sort((a,b)=>a.sha256.localeCompare(b.sha256));
const files=["scripts/parser-benchmark.ts","lib/privacy.ts","package-lock.json",
 ...readdirSync("lib/analysis").filter(n=>n.endsWith(".ts")).sort().map(n=>"lib/analysis/"+n)];
const freeze=JSON.stringify({revision,archive,typescript:ts.version,
 hashes:Object.fromEntries(files.map(p=>[p,hash(readFileSync(p))])),
 available:Object.keys(corpus).length,exclusions,cases},null,2)+"\n";
const manifest="docs/parser-freeze.json";
console.log({cases:cases.length,invalid:cases.filter(c=>c.invalid).length,exclusions,freeze:hash(freeze)});
if(process.argv[3]==="freeze"){
 writeFileSync(manifest,freeze,{flag:"wx"});
}else{
 if(readFileSync(manifest,"utf8")!==freeze)throw Error("Freeze mismatch");
 const output=process.argv[3]||"docs/parser-results.json";
 if(existsSync(output))throw Error("Choose a new output for replays");
 let tp=0,fp=0,tn=0,fn=0;
 const rows=cases.map(({path,invalid,sha256})=>{
  const code=corpus[path];
  const r=verify({"case.js":code},"case.js","javascript",code);
  const detected=r.verification?.syntax;
  if(detected!=="PASSED"&&detected!=="FAILED")throw Error("Unsupported verdict "+path);
  const positive=detected==="FAILED";
  if(positive&&invalid)tp++;
  else if(positive)fp++;
  else if(invalid)fn++;
  else tn++;
  return {sha256,detected,rules:r.issues.filter(i=>i.category==="Syntax error").map(i=>i.rule)};
 });
 const metrics={tp,fp,tn,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),accuracy:(tp+tn)/rows.length};
 writeFileSync(output,JSON.stringify({freeze:hash(freeze),metrics,rows},null,2)+"\n",{flag:"wx"});
 console.log(metrics);
}
