import {verify,verifyProject} from "../lib/analysis/engine";
const code='export const name = "demo".toUpperCase();';
const times:number[]=[];
for(let n=0;n<21;n++){
 const start=performance.now();
 verify({"sample.ts":code},"sample.ts","typescript");
 times.push(performance.now()-start);
}
const first=times.shift();
times.sort((a,b)=>a-b);
const project={"a.ts":"export function inc(n:number){return n+1}","b.ts":"import {inc} from './a';export const x=inc(2)","c.ts":"import {x} from './b';export const y=x+1"};
const start=performance.now();
for(const f of Object.keys(project))verify(project,f,"typescript");
console.log({first,median:(times[9]+times[10])/2,p95:times[18],threeFileMs:performance.now()-start,rssMiB:process.memoryUsage().rss/1048576});
for(const source of ['fetch("/api/tasks");','fetch("/api/tasks").catch(console.error);']){
 const r=verify({"a.js":source},"a.js","javascript");console.log(r.slopScore,r.issues.map(i=>i.rule),r.verification?.score);
}

const batchStart=performance.now();
verifyProject(project);
console.log("batch ms",performance.now()-batchStart);
