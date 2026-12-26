import type {SupportedLanguage} from "../types/audit";

// Internal development fixtures, authored with this feature. Not an independent
// holdout. Expected eligibility is fixed before the first paired measurement.
export const smartFixCases:{id:string;file:string;language:SupportedLanguage;code:string;eligible:boolean;files?:Record<string,string>;candidate?:string}[]=[
 {id:"parameter-number",file:"m.ts",language:"typescript",code:"export function twice(value:number){return value! * 2}",eligible:true},
 {id:"parameter-string",file:"m.ts",language:"typescript",code:"export function text(value:string){return value!.toUpperCase()}",eligible:true},
 {id:"parameter-boolean",file:"m.ts",language:"typescript",code:"export function invert(value:boolean){return !value!}",eligible:true},
 {id:"multiple-assertions",file:"m.ts",language:"typescript",code:"export function sum(a:number,b:number){return a! + b!}",eligible:true},
 {id:"nested-function",file:"m.ts",language:"typescript",code:"export function create(value:string){return function read(){return value!}}",eligible:true},
 {id:"react-return",file:"m.tsx",language:"react",code:"export default function Label({text}:{text:string}){return <span>{text!}</span>}",eligible:true},
 {id:"cross-file-safe",file:"m.ts",language:"typescript",code:"export function twice(value:number){return value! * 2}",files:{"use.ts":"import {twice} from './m'; export const total=twice(3);"},eligible:true},
 {id:"existing-local-control",file:"m.ts",language:"typescript",code:"export const input=3; export const output=input!;",eligible:true},
 {id:"nullable",file:"m.ts",language:"typescript",code:"export function read(value:number|null){return value!}",eligible:false},
 {id:"undefined-union",file:"m.ts",language:"typescript",code:"export function read(value:string|undefined){return value!}",eligible:false},
 {id:"unknown",file:"m.ts",language:"typescript",code:"export function read(value:unknown){return value!}",eligible:false},
 {id:"property-access",file:"m.ts",language:"typescript",code:"export function read(value:{total:number}){return value.total!}",eligible:false},
 {id:"index-access",file:"m.ts",language:"typescript",code:"export function read(values:number[]){return values[0]!}",eligible:false},
 {id:"clean-js",file:"m.js",language:"javascript",code:"export const value=42;",eligible:false},
 {id:"untrusted-replacement",file:"m.ts",language:"typescript",code:"export function price(value:number){return value * 2}",candidate:"export function price(value:number){return value * 3}",eligible:false},
 {id:"caller-regression",file:"m.ts",language:"typescript",code:"export function id(value:number){return value}",files:{"use.ts":"import {id} from './m'; export const total=id(2);"},candidate:"export function id(value:string){return value}",eligible:false},
 {id:"python-unknown-behavior",file:"m.py",language:"python",code:"def read(value):\n    return value\n",eligible:false},
 {id:"syntax-error",file:"m.ts",language:"typescript",code:"export const value = ;",eligible:false},
];
