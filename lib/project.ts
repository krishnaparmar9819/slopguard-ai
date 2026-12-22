import { validFile } from "./privacy";
import {diffLines} from "diff";

export function revisions(before:string,after:string){
 const parts:{old:string;next:string;fixed:boolean}[]=[];
 for(const part of diffLines(before,after,{maxEditLength:800})??[{removed:true,added:false,value:before},{added:true,removed:false,value:after}]){
  const previous=parts.at(-1);
  if(part.added&&previous&&!previous.fixed&&!previous.next)previous.next=part.value;
  else parts.push({old:part.added?"":part.value,next:part.removed?"":part.value,fixed:!part.added&&!part.removed});
 }
 return parts;
}

export function dependencies(manifest:string,lock:string){
 const pkg=JSON.parse(manifest||"{}"),locked=JSON.parse(lock||"{}");
 const result:Record<string,string>={};
 for(const [name,range] of Object.entries({...pkg.dependencies,...pkg.devDependencies})){
  const version=locked?.packages?.["node_modules/"+name]?.version;
  if(!/^(@[\w.-]+\/)?[\w.-]+$/.test(name)||name==="__proto__")continue;
  const exact=/^\d+\.\d+\.\d+$/;
  result[name]=typeof version==="string"&&exact.test(version)?
    version+" · "+(typeof range==="string"&&exact.test(range)?range===version?"Exact match":"Version mismatch":"Range unverified"):"Unverified";
 }
 return result;
}

function check(ok:unknown):asserts ok{
 if(!ok)throw Error("Unsafe or unsupported ZIP. Use a small source-only archive.");
}
export async function unzip(buffer:ArrayBuffer){
 const d=new DataView(buffer),bytes=new Uint8Array(buffer);
 const u=(i:number)=>d.getUint16(i,true),v=(i:number)=>d.getUint32(i,true);
 const end=bytes.length-22;
 check(end>=0&&bytes.length<=512000&&v(end)===0x06054b50&&!v(end+4)&&u(end+8)===u(end+10)&&u(end+10)<=64);
 let pos=v(end+16),total=0;
 const files:Record<string,string>=Object.create(null);
 const decoder=new TextDecoder("utf-8",{fatal:true});
 for(let i=0;i<u(end+10);i++){
  check(v(pos)===0x02014b50);
  const flags=u(pos+8),method=u(pos+10),packed=v(pos+20),size=v(pos+24),length=u(pos+28),local=v(pos+42);
  const path=decoder.decode(bytes.slice(pos+46,pos+46+length));
  const kind=u(pos+40)&0xf000;
  check(!kind||kind===0x8000||kind===0x4000);
  check(!(flags&1)&&!/[\\:\x00-\x1f]/.test(path)&&!path.startsWith("/")&&!path.split("/").includes("..")&&!/\.(zip|rar|7z|tar|gz)$/i.test(path));
  const crc=v(pos+16);
  pos+=46+length+u(pos+30)+u(pos+32);
  check(pos<=end);
  if(/(^|\/)(\.|dist\/|build\/|venv\/|node_modules\/|coverage\/)/i.test(path))continue;
  const name=path.split("/").at(-1)!;
  if(!validFile(name)&&!["package.json","package-lock.json"].includes(name))continue;
  total+=size;
  check(size<= (name.endsWith(".json")?300000:20000)&&total<=420000&&size<=packed*80&&!(name in files)&&
    v(local)===0x04034b50&&u(local+8)===method&&u(local+6)===flags&&[0,8].includes(method)&&
    decoder.decode(bytes.slice(local+30,local+30+u(local+26)))===path);
  const start=local+30+u(local+26)+u(local+28);
  check(start+packed<=v(end+16));
  const data=bytes.slice(start,start+packed);
  const input=new Blob([data]).stream();
  const reader=(method===8?input.pipeThrough(new DecompressionStream("deflate-raw")):input).getReader();
  const out=new Uint8Array(size);
  let offset=0,sum=-1;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    if(offset+value.length>size){await reader.cancel();check(false)}
    out.set(value,offset);offset+=value.length;
    for(const byte of value){
      sum^=byte;
      for(let bit=0;bit<8;bit++)sum=(sum>>>1)^((sum&1)?0xedb88320:0);
    }
  }
  check(offset===size&&((~sum)>>>0)===crc);
  files[name]=decoder.decode(out);
  check(!files[name].includes("\0")&&!!files[name].trim());
 }
 check(pos===end);
 const versions=dependencies(files["package.json"],files["package-lock.json"]);
 delete files["package.json"];delete files["package-lock.json"];
 check(Object.keys(files).length>0&&Object.keys(files).length<=6);
 return {files,versions};
}
