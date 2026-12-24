import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {readFileSync,readdirSync,writeFileSync} from "node:fs";
import ts from "typescript";
import type {SupportedLanguage} from "../types/audit";

const [mode,archives,previous,output="docs/external-syntax-results.json"]=process.argv.slice(2);
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const digest=(p:string)=>sha(readFileSync(p));
const frozen="docs/external-syntax-freeze.json";
const files=["lib/privacy.ts","package-lock.json","types/audit.ts","scripts/external-syntax.ts",
 "scripts/external-syntax-inputs.py",...readdirSync("lib/analysis").sort().map(n=>"lib/analysis/"+n)];
const fingerprint=()=>Object.fromEntries(files.map(p=>[p,digest(p)]));
const hashes=fingerprint();
type Item={repo:string;path:string;ext:"py"|"js"|"ts"|"jsx"|"tsx";bad:boolean;evidence:string;code:string};
const opts={encoding:"utf8",maxBuffer:64*1024*1024} as const;
const corpus:{items:Item[];archives:unknown}=JSON.parse(execFileSync("python",
 ["-I","scripts/external-syntax-inputs.py",archives],opts));
const languages={js:"javascript",ts:"typescript",py:"python",jsx:"react",tsx:"react"} as const;
function shape(code:string){
 code=code.replace(/^\s*#(?![!])[^\n]*$/gm,"");
 const scanner=ts.createScanner(ts.ScriptTarget.Latest,true,ts.LanguageVariant.Standard,code);
 const tokens:number[]=[];
 for(let k=scanner.scan();k!==ts.SyntaxKind.EndOfFileToken;k=scanner.scan())tokens.push(k);
 return sha(tokens.join(","));
}
const prior=new Set<string>();
function index(v:unknown){
 if(typeof v==="string"){
  if(/^[a-f0-9]{64}$/.test(v))prior.add(v);
  else if(v.length<=30000){prior.add(sha(v));prior.add(shape(v))}
 }else if(v&&typeof v==="object")Object.values(v).forEach(index);
}
const inputs=["lib/samples.ts",...["docs","tests","scripts"].flatMap(dir=>readdirSync(dir)
 .filter(n=>!n.startsWith("external-syntax")&&(/\.json$/.test(n)||dir!=="docs"&&/\.(ts|mjs)$/.test(n)))
 .sort().map(n=>dir+"/"+n))];
for(const p of inputs){
 const text=readFileSync(p,"utf8");
 if(p.endsWith(".json"))index(JSON.parse(text));
 else{
  function visit(n:ts.Node){
   if(ts.isStringLiteralLike(n))index(n.text);
   ts.forEachChild(n,visit);
  }
  visit(ts.createSourceFile(p,text,ts.ScriptTarget.Latest));
 }
}
if(digest(previous)!=="3f1a4ba85719b93f53f131d9489fd966feb7bc35938e48a7fa79e19a620839c2")throw Error("Previous TC39 archive required");
index(JSON.parse(execFileSync("python",["-I","-c",
 'import json,sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print(json.dumps([z.read(n).decode("utf8") for n in z.namelist() if n.endswith(".js")]))',previous],opts)));
const groups=new Map<string,Item[]>(),excluded:Record<string,number>={};
function exclude(key:string,count=1){excluded[key]=(excluded[key]??0)+count}
for(const i of corpus.items){
 if(!i.code.trim()||i.code.length>20000||i.code.includes("\0")){exclude("size/empty/NUL");continue}
 const key=shape(i.code);
 if(prior.has(key)||prior.has(sha(i.code))){exclude("prior");continue}
 const list=groups.get(key)??[];
 list.push(i);groups.set(key,list);
}
const codes=new Map<string,string>();
const cases:(Omit<Item,"code">&{language:SupportedLanguage;id:string;shape:string})[]=[];
const counts:Record<string,number>={};
for(const key of [...groups.keys()].sort()){
 const group=groups.get(key)!;
 if(new Set(group.map(i=>i.bad)).size>1){exclude("conflicting shape",group.length);continue}
 const {code,...metadata}=group.sort((a,b)=>sha(a.repo+a.path).localeCompare(sha(b.repo+b.path)))[0];
 exclude("duplicate",group.length-1);
 const language=languages[metadata.ext];
 if((counts[language]??0)>=500){exclude("reserve");continue}
 counts[language]=(counts[language]??0)+1;
 const id=sha(code);
 if(codes.has(id))throw Error("Duplicate");
 codes.set(id,code);
 cases.push({...metadata,language,id,shape:key});
}
const manifest=JSON.stringify({archives:corpus.archives,hashes,priorInputs:inputs.map(p=>[p,digest(p)]),
 priorTC39:digest(previous),versions:[process.version,ts.version],excluded,counts,cases},null,2)+"\n";
console.log(counts,excluded,sha(manifest));
if(mode==="freeze")writeFileSync(frozen,manifest,{flag:"wx"});
else if(mode==="run"){
 if(readFileSync(frozen,"utf8")!==manifest)throw Error("Manifest differs from freeze");
 void evaluate();
}
async function evaluate(){
 const {verify}=await import("../lib/analysis/engine");
 const rows:{id:string;language:SupportedLanguage;status:string|undefined;outcome:string}[]=[];
 for(const c of cases){
  const code=codes.get(c.id)!,file="sample."+c.ext;
  let status:string|undefined;
  try{status=verify({[file]:code},file,c.language as SupportedLanguage,code).verification?.syntax}
  catch{status="ERROR"}
  const outcome=status==="FAILED"?(c.bad?"tp":"fp"):status==="PASSED"?(c.bad?"fn":"tn"):"unsupported";
  rows.push({id:c.id,status,outcome,language:c.language});
  if(rows.length%500===0)console.log(rows.length);
 }
 if(JSON.stringify(hashes)!==JSON.stringify(fingerprint()))throw Error("Engine drift");
 const metrics=Object.keys(counts).map(language=>{
  const subset=rows.filter(r=>r.language===language);
  const [tp,fp,tn,fn,unsupported]=["tp","fp","tn","fn","unsupported"].map(k=>subset.filter(r=>r.outcome===k).length);
  return {language,tp,fp,tn,fn,unsupported,precision:tp/(tp+fp),recall:tp/(tp+fn),
   f1:2*tp/(2*tp+fp+fn),accuracy:(tp+tn)/(tp+tn+fp+fn)};
 });
 writeFileSync(output,JSON.stringify({freeze:sha(manifest),metrics,rows},null,2)+"\n",{flag:"wx"});
 console.table(metrics);
}
