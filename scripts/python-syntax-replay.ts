import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync,writeFileSync} from "node:fs";
import {verify} from "../lib/analysis/engine";
import assert from "node:assert/strict";

const digest=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
const manifest="docs/external-syntax-freeze.json",baseline="docs/external-syntax-results.json";
assert.equal(digest(manifest),"06e51e6e4128454465d9c5c84b87e76a078a884dd111f01d15bb5fbf3358aefb");
assert.equal(digest(baseline),"6c1087fad22d8d9252555d3a9e77980638e86181215883ee5e11857704728580");
type Item={id:string;path:string;repo:string;bad:boolean;language:string;ext:string};
const items:Item[]=JSON.parse(readFileSync(manifest,"utf8")).cases.filter((i:Item)=>i.language==="python");
assert.equal(items.length,500);
const old=new Map<string,string>(JSON.parse(readFileSync(baseline,"utf8")).rows.map((r:{id:string;outcome:string})=>[r.id,r.outcome]));
// Read only named members from the frozen React split. Never regenerate the pool.
const codes:string[]=JSON.parse(execFileSync("python",["-I","-c",String.raw`
import sys,zipfile,pathlib,json,hashlib
archives=json.load(open("docs/external-syntax-freeze.json"))["archives"]
out=[];zips={}
for case in json.load(sys.stdin):
    repo=case["repo"];rev=archives[repo]["revision"]
    if repo not in zips:
        zips[repo]=zipfile.ZipFile(pathlib.Path(sys.argv[1])/(repo.replace("/","-")+"-"+rev+".zip"))
    path, sep, name=case["path"].partition("#")
    data=zips[repo].read(repo.split("/")[1]+"-"+rev+"/"+path)
    if sep:
        body=next(b.partition("]\n")[2] for b in data.decode().split("[case ")[1:] if b.partition("]\n")[0]==name)
        data="\n".join(l for l in body.partition("\n[out]\n")[0].splitlines() if not l.startswith("--")).strip("\n").encode()
    assert hashlib.sha256(data).hexdigest()==case["id"]
    out.append(data.decode("utf8"))
print(json.dumps(out))
`,process.argv[2]],{input:JSON.stringify(items),encoding:"utf8",maxBuffer:8000000}));

const hashes=Object.fromEntries(["package-lock.json","lib/privacy.ts","lib/source-format.ts",...readdirSync("lib/analysis").sort().map(p=>"lib/analysis/"+p)].map(p=>[p,digest(p)]));
const rows=items.map((item,i)=>{
 const code=codes[i];
 // Biome names fixture parse goals before the transport extension.
 const file="sample.py";
 const r=verify({[file]:code},file,"python",code);
 const status=r.verification?.syntax;
 assert(status==="PASSED"||status==="FAILED"||status==="UNSUPPORTED");
 const outcome=status==="UNSUPPORTED"?"unsupported":status==="FAILED"?(item.bad?"tp":"fp"):(item.bad?"fn":"tn");
 return {id:item.id,before:old.get(item.id),outcome,
  syntax:r.issues.filter(x=>x.category==="Syntax error").map(x=>x.rule)};
});
const [tp,tn,fp,fn]=["tp","tn","fp","fn"].map(x=>rows.filter(r=>r.outcome===x).length);
const unsupported=500-tp-tn-fp-fn;
const metrics={tp,tn,fp,fn,unsupported,coverage:(500-unsupported)/500,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),accuracy:(tp+tn)/(500-unsupported),correctShare:(tp+tn)/500};
console.log(metrics);
for(const [i,r] of rows.entries())if(["fp","fn"].includes(r.outcome))console.log(r.before,r.outcome,items[i].path.split("/").slice(-2).join("/"));
writeFileSync(process.argv[3],JSON.stringify({manifest:digest(manifest),baseline:digest(baseline),hashes,metrics,rows},null,2)+"\n",{flag:"wx"});
