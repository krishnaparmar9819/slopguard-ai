import assert from "node:assert/strict";
import {isolated} from "../lib/isolated";
async function run(){
 const input={files:{"m.ts":"export const price:number='wrong'"},file:"m.ts",lang:"typescript"};
 const signal=new AbortController().signal;
 await assert.rejects(isolated(input,signal,1));
 await assert.rejects(isolated(input,AbortSignal.abort()));
 const result=await isolated(input,signal) as {issues:{rule:string}[]};
 assert(result.issues.some(i=>i.rule==="TS2322"));
 console.log("Deadline, cancellation and isolated type diagnostics passed");
}
void run();
