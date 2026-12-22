import assert from "node:assert/strict";
import {crc32,deflateRawSync} from "node:zlib";
import {dependencies,revisions,unzip} from "../lib/project";
import {verify} from "../lib/analysis/engine";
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
async function main(){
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
