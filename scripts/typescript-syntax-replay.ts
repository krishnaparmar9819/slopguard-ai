import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync,writeFileSync} from "node:fs";
import {verify} from "../lib/analysis/engine";
import {parse} from "@babel/parser";
import assert from "node:assert/strict";

const digest=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
const manifest="docs/external-syntax-freeze.json",baseline="docs/external-syntax-results.json";
assert.equal(digest(manifest),"06e51e6e4128454465d9c5c84b87e76a078a884dd111f01d15bb5fbf3358aefb");
assert.equal(digest(baseline),"6c1087fad22d8d9252555d3a9e77980638e86181215883ee5e11857704728580");
type Item={id:string;path:string;repo:string;bad:boolean;language:string;ext:string};
const items:Item[]=JSON.parse(readFileSync(manifest,"utf8")).cases.filter((i:Item)=>i.language==="typescript");
assert.equal(items.length,500);
const old=new Map<string,string>(JSON.parse(readFileSync(baseline,"utf8")).rows.map((r:{id:string;outcome:string})=>[r.id,r.outcome]));
// Read only named members from the frozen TS split. Never regenerate the pool.
const codes:string[]=JSON.parse(execFileSync("python",["-I","-c",`
import sys,zipfile,pathlib,json,hashlib
archives=json.load(open("docs/external-syntax-freeze.json"))["archives"]
out=[];zips={}
for case in json.load(sys.stdin):
    repo=case["repo"];rev=archives[repo]["revision"]
    if repo not in zips:
        zips[repo]=zipfile.ZipFile(pathlib.Path(sys.argv[1])/(repo.replace("/","-")+"-"+rev+".zip"))
    data=zips[repo].read(repo.split("/")[1]+"-"+rev+"/"+case["path"])
    assert hashlib.sha256(data).hexdigest()==case["id"]
    out.append(data.decode("utf8"))
print(json.dumps(out))
`,process.argv[2]],{input:JSON.stringify(items),encoding:"utf8",maxBuffer:8000000}));

// Retrospective triage only. No paths, categories or labels reach verify.
function triage(item:Item,code:string){
 if(old.get(item.id)==="fp"){
  if(item.path.includes("svelte_")||item.path.includes("vue_"))return "Framework fragment";
  if(item.path.includes("/tsx/"))return "JSX source mode";
  return "Parser disagreement";
 }
 if(old.get(item.id)!=="fn")return;
 try{
  parse(code,{sourceType:"unambiguous",plugins:["typescript","decorators","decoratorAutoAccessors"],allowUndeclaredExports:true});
  return "Contextual compiler or dialect";
 }catch(err){
  if(!(err instanceof SyntaxError)||!("reasonCode" in err))throw err;
  return String(err.reasonCode);
 }
}
const hashes=Object.fromEntries(["package-lock.json","lib/privacy.ts",...readdirSync("lib/analysis").sort().map(p=>"lib/analysis/"+p)].map(p=>[p,digest(p)]));
const rows=items.map((item,i)=>{
 const code=codes[i];
 const r=verify({"sample.ts":code},"sample.ts","typescript",code);
 const status=r.verification?.syntax;
 assert(status==="PASSED"||status==="FAILED");
 const outcome=status==="FAILED"?(item.bad?"tp":"fp"):(item.bad?"fn":"tn");
 return {id:item.id,before:old.get(item.id),reason:triage(item,code),outcome,
  syntax:r.issues.filter(x=>x.category==="Syntax error").map(x=>x.rule)};
});
assert.equal(rows.filter(r=>r.reason).length,142);
const [tp,tn,fp,fn]=["tp","tn","fp","fn"].map(x=>rows.filter(r=>r.outcome===x).length);
const metrics={tp,tn,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),accuracy:(tp+tn)/500};
console.log(metrics);
for(const [i,r] of rows.entries())if(["fp","fn"].includes(r.outcome))console.log(r.before,r.outcome,r.reason,items[i].path.split("/").slice(-2).join("/"));
writeFileSync(process.argv[3],JSON.stringify({manifest:digest(manifest),baseline:digest(baseline),hashes,metrics,rows},null,2)+"\n",{flag:"wx"});
