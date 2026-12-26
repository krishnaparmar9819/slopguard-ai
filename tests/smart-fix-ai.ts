import assert from "node:assert/strict";
import {POST} from "../app/api/audit/route";
import {fixEvidence} from "../lib/fixEvidence";

async function run(){
 const fetch=globalThis.fetch;
 let calls=0;
 const source="export function twice(value:number){return value! * 2}";
 const safe=source.replace("value!","value");
 let proposal=safe;
 globalThis.fetch=async()=>{
  calls++;
  return Response.json({choices:[{message:{content:JSON.stringify({verdictTitle:"Review",summary:"Checked draft",issues:[],refactoredCode:proposal})}}]});
 };
 const request=(retry:number,apiKey="sk-mock-only-key")=>POST(new Request("http://localhost/api/audit",{
  method:"POST",body:JSON.stringify({code:source,file:"m.ts",language:"typescript",mode:"ai",retry,apiKey})}));
 try{
  const good=await request(1);assert.equal(good.status,200);
  const checked=await good.json();assert(fixEvidence(checked.verification).eligible);
  assert.equal(checked.refactoredCode,safe);assert.equal(checked.verification.tests,"NOT RUN");
  proposal="export function twice(value:number){return value * 3}";
  const bad=await request(2);assert.equal(bad.status,200);
  const rejected=await bad.json();assert.equal(fixEvidence(rejected.verification).eligible,false);
  assert.match(rejected.verification.warning,/preserves/);
  assert.equal((await request(4)).status,400);
  assert.equal(calls,2,"Over-limit request must not contact AI");
  assert.equal((await request(1,"")).status,401);assert.equal(calls,2);
  console.log("PASS mocked AI supported correction, behavior-changing rejection, retry limit and missing key. Paid calls 0.");
 }finally{globalThis.fetch=fetch}
}
void run();
