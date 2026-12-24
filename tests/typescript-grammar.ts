import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

// Short, local controls. Each row pairs a grammar error and an accepted form.
const controls=[
 ["ambient body","declare function read():number { return 3 }","declare function read():number;"],
 ["ambient initializer","declare let port:number=3000","declare let port:number"],
 ["ambient generator","declare function* pages():Iterator<number>","declare function pages():Iterator<number>"],
 ["overload generator","function* rows(n:number); function* rows(n:number){}","function rows(n:number):Generator; function* rows(n:number){}"],
 ["definite assignment","let label!:string='start'","let label!:string"],
 ["namespace import","namespace Utils { import x from 'pkg' }","namespace Utils { export const n=3 }"],
 ["namespace export","namespace Utils { export default 12 }","namespace Utils { export const value=12 }"],
 ["import alias","import type Foo = Bar.Value","import Foo = Bar.Value"],
 ["type export","export type {type ID} from './ids'","export type {ID} from './ids'"],
 ["modifiers","class Base { readonly static id:number }","class Base { static readonly id:number }"],
 ["accessor arity","class Store {get key(n:number){return n}}","class Store {get key(){return 1}}"],
 ["setter result","class Store {set key(n:number):void{}}","class Store {set key(n:number){}}"],
 ["private field","class Store {private #id=4}","class Store {#id=4}"],
 ["static block","class Item {public static {}}","class Item {static {}}"],
 ["abstract member","class Item {abstract run():void}","abstract class Item {abstract run():void}"],
 ["constructor generic","class Item {constructor<X>(){}}","class Item<X> {constructor(){}}"],
 ["constructor this","class Item {constructor(this:Item){}}","class Item {constructor(other:Item){}}"],
 ["parameter property","class Item {constructor(public [x]:number[]){}}","class Item {constructor(public x:number[]){}}"],
 ["index signature","class Item {public [i:number]:string}","class Item {[i:number]:string}"],
 ["type argument","type Names = Array<>","type Names = Array<string>"],
 ["type parameter","interface Row<> {}","interface Row<T> {}"],
 ["tuple order","type Row = [number?,string]","type Row = [number,string?]"],
 ["readonly type","type Id = readonly number","type Id = readonly number[]"],
 ["heritage","interface Detail extends {}","interface Detail extends Base {}"],
 ["binding collision","enum Status {} type Status = boolean","enum Status {} type Flag = boolean"],
 ["strict binding","'use strict'; const eval=2","export interface eval { value:number }"],
 ["rest position","function use(...a:string[],b:number){}","function use(b:number,...a:string[]){}"],
 ["optional initializer","function use(p?:number=2){}","function use(p:number=2){}"],
 ["statement position","if (ok) interface Missing {}","if (ok) {interface Local {}}"],
 ["reserved type","interface string {}","interface TextValue {}"],
 ["control flow","function test(){break}","function test(){while(true){break}}"],
 ["decorators","class Token { @mark static {} }","class Token { constructor(@mark id:number){} }"],
 ["resource declaration","declare using handle = open()","using handle = open()"],
 ["module async","export const n = ;","export const result=await getData()"],
 ["script mode","const obj={...rest,","namespace Tools { export function count(){return 3} }"]
];
function review(code:string){return verify({"sample.ts":code},"sample.ts","typescript",code)}
for(const [name,bad,good] of controls){
 assert.equal(review(bad).verification?.syntax,"FAILED",name+" rejection");
 assert.equal(review(good).verification?.syntax,"PASSED",name+" valid");
}
for(const code of ["const n:string=4","import {x} from 'missing'","try {} catch (err:Error) {}","type T=1;type T=2"]){
 const r=review(code);
 assert.equal(r.verification?.syntax,"PASSED",code);
 assert.notEqual(r.verification?.types,"PASSED",code);
}
const conflict=review("type Select = X extends (arg: T extends U ? P : Q) => string ? true : false;");
assert.equal(conflict.verification?.syntax,"PASSED");
assert.equal(conflict.verification?.status,"FAILED");
assert(conflict.issues.some(i=>i.rule==="TS1005"));
console.log(controls.length+" pairs, 4 semantic separation checks and compiler disagreement passed");
