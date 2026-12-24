import assert from "node:assert/strict";
import {crc32,deflateRawSync} from "node:zlib";
import {dependencies,revisions,unzip} from "../lib/project";
import {verify} from "../lib/analysis/engine";
import {maxFiles} from "../lib/projectLimits";
export function fixtureZip(name:string,body:string,kind=0){
 const data=Buffer.from(body),packed=deflateRawSync(data);
 const local=Buffer.alloc(30),central=Buffer.alloc(46),end=Buffer.alloc(22);
 local.writeUInt32LE(0x04034b50);local.writeUInt16LE(8,8);
 local.writeUInt32LE(crc32(data),14);local.writeUInt32LE(packed.length,18);
 local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
 central.writeUInt32LE(0x02014b50);local.copy(central,6,4,30);
 central.writeUInt16LE(kind,40);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);
 end.writeUInt32LE(46+name.length,12);end.writeUInt32LE(30+name.length+packed.length,16);
 return Uint8Array.from(Buffer.concat([local,Buffer.from(name),packed,central,Buffer.from(name),end])).buffer;
}
function archive(nested:Record<string,string>){
 const local:Buffer[]=[],directory:Buffer[]=[];
 for(const [name,code] of Object.entries(nested)){
  const entry=Buffer.from(fixtureZip(name,code));
  const offset=entry.readUInt32LE(entry.length-6);
  const record=entry.subarray(offset,-22);
  record.writeUInt32LE(Buffer.concat(local).length,42);
  local.push(entry.subarray(0,offset));
  directory.push(record);
 }
 const end=Buffer.alloc(22);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(local.length,8);end.writeUInt16LE(local.length,10);
 end.writeUInt32LE(Buffer.concat(directory).length,12);end.writeUInt32LE(Buffer.concat(local).length,16);
 return Uint8Array.from(Buffer.concat([...local,...directory,end])).buffer;
}
async function main(){
 const large=Object.fromEntries(Array.from({length:maxFiles},(_,i)=>["src/module"+i+"/index.ts","export const id="+i]));
 const packed=archive(large);
 assert.deepEqual({...((await unzip(packed)).files)},large);
 await assert.rejects(unzip(packed,AbortSignal.abort()));
 await assert.rejects(unzip(archive({...large,"extra.ts":"export const id=0"})));
 const nested={"src/api/index.ts":"export const value=1","src/ui/index.ts":"export {value} from '../api'"};
 const zip=await unzip(archive(nested));
 assert.deepEqual({...zip.files},nested);
 assert.match(verify(zip.files,"src/ui/index.ts","typescript").modules![0],/CONFIRMED VALID/);
 const body="export const a=42";
 assert.equal((await unzip(fixtureZip("src/file.ts",body))).files["file.ts"],body);
 for(const name of ["../a.ts","a.zip","node_modules/a.ts",".env","C:/a.ts","secret.ts"])await assert.rejects(unzip(fixtureZip(name,body)));
 await assert.rejects(unzip(fixtureZip("link.ts",body,0xa000)));
 await assert.rejects(unzip(fixtureZip("huge.ts","a".repeat(30000))));
 assert.equal(dependencies('{"dependencies":{"foo":"1.2.3"}}','{"packages":{"node_modules/foo":{"version":"1.2.4"}}}').foo,"1.2.4 · Version mismatch");
 const parts=revisions("a\nb\nc","A\nb\nC");
 assert.equal(parts.map((p,i)=>i===0?p.next:p.old).join(""),"A\nb\nc");
 const files={"a.ts":body};
 assert.equal(verify(files,"a.ts","typescript","import {x} from 'missing';export const a=x").verification?.status,"FAILED");
 console.log("ZIP, version, diff and verification checks passed");
}
void main();
