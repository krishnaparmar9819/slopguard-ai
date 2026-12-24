import ts from "typescript";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {builtinModules} from "node:module";

// Only package names in this list can cause disk reads. Uploaded paths are
// resolved against virtual keys, never passed to the server filesystem.
const packages=["@types/node","@types/react","@types/react-dom","csstype","undici-types","diff","lucide-react",
 "@lezer/common","@lezer/python","@lezer/javascript","@lezer/lr","@lezer/highlight"];
const versions=new Map<string,string>();
let locked:Record<string,{version?:string}>|undefined;
const declarations=new Map<string,string>();
const parsed=new Map<string,ts.SourceFile>();
const loaded=new Set<string>();
const native=new Set(builtinModules.map(n=>n.replace(/^node:/,"")));
function load(name:string){
 if(loaded.has(name)||!packages.includes(name))return;
 loaded.add(name);
 const base=join(process.cwd(),"node_modules",name);
 function walk(folder:string,depth:number){
  if(depth>4)return;
  for(const child of readdirSync(join(base,folder),{withFileTypes:true})){
   const key=folder+child.name;
   if(child.isDirectory()&&!/^(ts\d|node_modules)/.test(child.name))walk(key+"/",depth+1);
   if(child.isFile()&&(/\.d\.[cm]?ts$/.test(key)||key==="package.json")){
    declarations.set("/node_modules/"+name+"/"+key,readFileSync(join(base,key),"utf8"));
   }
  }
 }
 try{
  locked ??= JSON.parse(readFileSync(join(process.cwd(),"package-lock.json"),"utf8")).packages;
  const manifest=JSON.parse(readFileSync(join(base,"package.json"),"utf8"));
  if(manifest.name!==name||typeof manifest.version!=="string"||
     manifest.version!==locked?.["node_modules/"+name]?.version)return;
  walk("",0);
  versions.set(name,manifest.version);
 }catch{ /* Missing declarations remain unresolved. */ }
}
export function trusted(sources:Map<string,ts.SourceFile>){
 const wanted=new Set<string>();
 for(const unit of sources.values()){
  if(/\b(process|Buffer|__dirname|__filename|require|NodeJS)\b/.test(unit.text))wanted.add("@types/node");
  if(/\.[jt]sx$/.test(unit.fileName))wanted.add("@types/react");
  for(const {fileName} of ts.preProcessFile(unit.text,true,true).importedFiles){
   if(native.has(fileName.replace(/^node:/,"")))wanted.add("@types/node");
   if(/^react(-dom)?(\/|$)/.test(fileName)||fileName==="lucide-react")wanted.add("@types/react");
   if(fileName==="react-dom"||fileName.startsWith("react-dom/"))wanted.add("@types/react-dom");
   if(packages.includes(fileName))wanted.add(fileName);
  }
 }
 if(wanted.has("@types/react"))wanted.add("csstype");
 if(wanted.has("@types/node"))wanted.add("undici-types");
 if(wanted.has("@lezer/python")||wanted.has("@lezer/javascript")){
  wanted.add("@lezer/lr");
  wanted.add("@lezer/highlight");
 }
 if(wanted.has("@lezer/lr")||wanted.has("@lezer/highlight"))wanted.add("@lezer/common");
 for(const name of wanted)load(name);
 function read(n:string){
  if(!n.startsWith("/node_modules/"))return;
  for(const pkg of wanted)if(versions.has(pkg)&&n.startsWith("/node_modules/"+pkg+"/"))return declarations.get(n);
 }
 return {
  roots:[...wanted].filter(n=>n.startsWith("@types/")).map(n=>"/node_modules/"+n+"/index.d.ts").filter(n=>read(n)!==undefined),
  read,
  get(n:string){
   const code=read(n);if(code===undefined)return;
   if(!parsed.has(n))parsed.set(n,ts.createSourceFile(n,code,ts.ScriptTarget.ES2022,true));
   return parsed.get(n);
  }
 };
}
