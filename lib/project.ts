import { validFile,validWorkspacePath } from "./privacy";
import {frameworkFormat} from "./source-format";
import {maxFiles,maxArchiveBytes,maxProjectBytes,maxEntries} from "./projectLimits";
import {diffLines} from "diff";
import {valid,validRange,satisfies} from "semver";

export function revisions(before:string,after:string){
 const parts:{old:string;next:string;fixed:boolean}[]=[];
 for(const part of diffLines(before,after,{maxEditLength:800})??[{removed:true,added:false,value:before},{added:true,removed:false,value:after}]){
  const previous=parts.at(-1);
  if(part.added&&previous&&!previous.fixed&&!previous.next)previous.next=part.value;
  else parts.push({old:part.added?"":part.value,next:part.removed?"":part.value,fixed:!part.added&&!part.removed});
 }
 return parts;
}

function record(value:unknown):Record<string,unknown>{
 return value && typeof value==="object" && !Array.isArray(value) ? value as Record<string,unknown> : {};
}
function metadata(text:string){
 try{return record(JSON.parse(text))}catch{return {}}
}
function compare(version:unknown,range:unknown){
 if(typeof version!=="string" || !valid(version) || typeof range!=="string" ||
    !range.trim() || range.length>256 || !validRange(range))return "Unverified";
 const status=!satisfies(version,range)?"Version mismatch":version===range?"Exact match":"Compatible range";
 return version+" · "+status+(valid(range)? "":" ("+range+")");
}

export function dependencies(manifest:string,lock:string){
 const pkg=metadata(manifest),locked=metadata(lock);
 const legacy=locked.lockfileVersion===1;
 const tree=record(legacy?locked.dependencies:locked.packages);
 const complete=legacy ? Object.keys(tree).length>0 :
   (locked.lockfileVersion===2||locked.lockfileVersion===3)&&Object.hasOwn(tree,"")&&
   Object.keys(record(tree[""])).length>0;
 const result:Record<string,string>=Object.create(null);
 const node=record(pkg.volta).node??record(pkg.engines).node;
 const allowed=/^(@[\w.-]+\/)?[\w.-]+$/;
 function lookup(name:string,range:unknown,optional:boolean){
  const path=legacy?name:"node_modules/"+name;
  if(!Object.hasOwn(tree,path))return optional?"Optional absent · Unverified":
    complete?"Missing from lock":"Unverified";
  return compare(record(tree[path]).version,range);
 }
 function requirements(owner:string,data:Record<string,unknown>){
  const engines=record(data.engines);
  if(Object.hasOwn(engines,"node"))result[owner+" · Node target"]=compare(node,engines.node);
  const meta=record(data.peerDependenciesMeta);
  for(const [name,range] of Object.entries(record(data.peerDependencies))){
   if(allowed.test(name))result[owner+" · peer "+name]=lookup(name,range,record(meta[name]).optional===true);
  }
 }
 requirements("Project",pkg);
 const optional=record(pkg.optionalDependencies);
 for(const [name,range] of Object.entries({...record(pkg.devDependencies),...record(pkg.dependencies),...optional})){
  if(!allowed.test(name)||name==="__proto__")continue;
  result[name]=lookup(name,range,Object.hasOwn(optional,name));
  requirements(name,record(tree[legacy?name:"node_modules/"+name]));
 }
 if(!Object.keys(result).length&&(manifest||lock))result["Dependency metadata"]="Unverified";
 return result;
}

function check(ok:unknown):asserts ok{
 if(!ok)throw Error("Unsafe or unsupported ZIP. Use a small source-only archive.");
}
export async function unzip(buffer:ArrayBuffer,signal?:AbortSignal){
 const d=new DataView(buffer),bytes=new Uint8Array(buffer);
 const u=(i:number)=>d.getUint16(i,true),v=(i:number)=>d.getUint32(i,true);
 const end=bytes.length-22;
 check(end>=0&&bytes.length<=maxArchiveBytes&&v(end)===0x06054b50&&!v(end+4)&&u(end+8)===u(end+10)&&u(end+10)<=maxEntries);
 const directoryStart=v(end+16);
 let pos=directoryStart,total=0,count=0,inflated=0;
 const seen=new Set<string>();
 const manifests:Record<string,string>=Object.create(null);
 const skipped:{path:string;reason:string}[]=[];
 const files:Record<string,string>=Object.create(null);
 const decoder=new TextDecoder("utf-8",{fatal:true});
 for(let i=0;i<u(end+10);i++){
  signal?.throwIfAborted();
  check(v(pos)===0x02014b50);
  const flags=u(pos+8),method=u(pos+10),packed=v(pos+20),size=v(pos+24),length=u(pos+28),local=v(pos+42);
  const path=decoder.decode(bytes.slice(pos+46,pos+46+length));
  const kind=u(pos+40)&0xf000;
  check(!kind||kind===0x8000||kind===0x4000);
  check(!(flags&1)&&!/[\\:\x00-\x1f]/.test(path)&&!path.startsWith("/")&&!path.split("/").includes("..")&&!/\.(zip|rar|7z|tar|gz)$/i.test(path));
  const crc=v(pos+16);
  pos+=46+length+u(pos+30)+u(pos+32);
  check(pos<=end);
  check(!seen.has(path));
  seen.add(path);
  check(local+30<=directoryStart&&v(local)===0x04034b50&&u(local+8)===method&&u(local+6)===flags);
  const start=local+30+u(local+26)+u(local+28);
  check(start+packed<=directoryStart&&decoder.decode(bytes.slice(local+30,local+30+u(local+26)))===path);
  if(path.endsWith("/"))continue;
  const skip=(reason:string)=>skipped.push({path,reason});
  const manifest=validWorkspacePath(path)&&/(^|\/)package(?:-lock)?\.json$/.test(path);
  if(!manifest&&!validFile(path)){
   const format=frameworkFormat(path);
   skip(format?format+" syntax is unsupported":"Unsupported format or excluded path");
   continue;
  }
  if(![0,8].includes(method)){skip("Unsupported compression");continue}
  if(!size){skip("Empty file");continue}
  if(size>(manifest?300000:20000)){skip("File exceeds size limit");continue}
  check(size<=packed*80);
  if(inflated+size>maxProjectBytes+600000||!manifest&&(count>=maxFiles||total+size>maxProjectBytes)){
   skip("Project size or file limit reached");continue;
  }
  inflated+=size;
  const data=bytes.slice(start,start+packed);
  const input=new Blob([data]).stream();
  const reader=(method===8?input.pipeThrough(new DecompressionStream("deflate-raw")):input).getReader();
  const out=new Uint8Array(size);
  let offset=0,sum=-1;
  while(true){
    const {done,value}=await reader.read();
   if(signal?.aborted){await reader.cancel();signal.throwIfAborted()}
    if(done)break;
    if(offset+value.length>size){await reader.cancel();check(false)}
    out.set(value,offset);offset+=value.length;
    for(const byte of value){
      sum^=byte;
      for(let bit=0;bit<8;bit++)sum=(sum>>>1)^((sum&1)?0xedb88320:0);
    }
  }
  check(offset===size&&((~sum)>>>0)===crc);
  let content:string;
  try{content=decoder.decode(out)}catch{skip("Binary or invalid UTF-8");continue}
  if(/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(content)){skip("Binary content");continue}
  if(!content.trim()){skip("Empty file");continue}
  if(manifest){manifests[path]=content;continue}
  files[path]=content;
  count++;
  total+=size;
 }
 check(pos===end);
 const versions:Record<string,string>=Object.create(null);
 const workspaces=new Set(Object.keys(manifests).map(path=>path.slice(0,path.lastIndexOf("/")+1)));
 for(const folder of workspaces){
  const local=dependencies(manifests[folder+"package.json"],manifests[folder+"package-lock.json"]);
  for(const [name,status] of Object.entries(local))versions[folder+name]=status;
 }
 return {files,versions,manifests,skipped};
}
