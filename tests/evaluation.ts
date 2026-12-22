import {semantic} from "../lib/analysis/category";
import {verify} from "../lib/analysis/engine";
import type {SupportedLanguage} from "../types/audit";
// Frozen before evaluation. Empty target means no findings. Positive targets require a matching rule.
const corpus:[string,string,string,Record<string,string>?][]=[
 ["js","export const pluck = ({id}) => id",""],
 ["js","export const count = 2 ** 4",""],
 ["js","export const r = /eval\\(/",""],
 ["ts","export type Token = string & {readonly brand:unique symbol}",""],
 ["ts","export const key = Symbol.for('ok')",""],
 ["ts","export const pick = <T,>(x:T) => x",""],
 ["tsx","export function Tag(){return <span>Hi</span>}",""],
 ["tsx","export const Panel=({n}:{n:number})=><b>{n}</b>",""],
 ["py","def square(n):\n    return n*n",""],
 ["py","def ids(xs): return [x.id for x in xs]",""],
 ["py","message = 'except: print(1)'",""],
 ["js","export const msg='TODO: print()'",""],
 ["ts","import {size} from './sizes'; export const n=size('hi')","",{"sizes.ts":"export const size=(s:string)=>s.length"}],
 ["js","export const obj = { get id(){return 7} }",""],
 ["ts","export const n:never = 10","TS2322"],
 ["js","export const y = (4 + )","TS1109"],
 ["py","def sample(n:\n  return n","syntax"],
 ["tsx","export const View=()=> <p></span>","TS17002"],
 ["ts","export const n = 'hi'.trimStartAll()","TS2339"],
 ["js","export const d = Math.squareroot(16)","TS2339"],
 ["ts","export const ok=Number.isInteger()","TS2554"],
 ["ts","fetch('/tasks/7')","unhandled-fetch"],
 ["js","async function load(){fetch('/events')} export {load}","unhandled-fetch"],
 ["tsx","useEffect(()=>{setCount(count+1)})","effect-dependencies"],
 ["tsx","useEffect(()=>{setTimeout(refresh,200)},[refresh])","effect-cleanup"],
 ["tsx","function View(){const [n,setN]=useState(0); setN(n+1); return <i/>}","render-update"],
 ["ts","import {read} from './io'; read()","TS2305",{"io.ts":"export function write(){}"}],
 ["ts","import {send} from './net'; send(8)","TS2345",{"net.ts":"export function send(url:string){}"}],
 ["ts","import {run} from './absent';run()","TS2307"],
 ["py","def group(cache={}): return cache","mutable-default"],
 ["py","try: save()\nexcept: recover()","bare-except"],
 ["ts","export function a(x:number){return x*2} export function b(x:number){return x*2}","duplicate-body"],
 ["js","export var statusCode=204","legacy-var"],
 ["ts","export const payload=JSON.parse('{}')","unsafe-json"],
 ["ts","export const f=()=>{try{work()}catch{}}","empty-catch"],
 ["ts","export const t=()=>{const z=8;return z}",""]
];
let semanticTP=0;
let tp=0,fp=0,fn=0,tn=0,changed=0,accepted=0,unsupported=0;
const times:number[]=[];
for(const [ext,code,target,project] of corpus){
 const file="entry."+ext;
 const lang=({ts:"typescript",js:"javascript",tsx:"react",py:"python"} as Record<string,SupportedLanguage>)[ext];
 const start=performance.now();
 const result=verify({...project,[file]:code},file,lang);
 times.push(performance.now()-start);
 const hit=target?result.issues.some(i=>i.rule===target):result.issues.length>0;
 if(target&&result.issues.some(i=>semantic(i.rule??"")===semantic(target)))semanticTP++;
 if(target){if(hit)tp++;else fn++}else if(hit)fp++;else tn++;
 if(!!target!==hit) console.log("Mismatch",times.length,target,result.issues.map(i=>i.rule));
 const v=result.verification!;
 if(v.types==="UNSUPPORTED")unsupported++;
 if(result.refactoredCode!==code){
  changed++;
  if(v.syntax==="PASSED"&&v.types==="PASSED"&&v.status==="PARTIALLY VERIFIED")accepted++;
 }
}
times.sort((a,b)=>a-b);
console.log({semanticTP,semanticFN:tp+fn-semanticTP,p95Ms:times[Math.ceil(times.length*.95)-1],count:times.length,tp,tn,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),medianMs:(times[17]+times[18])/2,accepted,changed,unsupported});
