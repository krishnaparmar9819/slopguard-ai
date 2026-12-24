import assert from "node:assert/strict";
import {POST} from "../app/api/audit/route";
import {grade,rating,scoreLabel} from "../lib/analysis/score";
import {reportText} from "../lib/reportText";
import type {AuditIssue,AuditResult,Severity} from "../types/audit";

const boundaries=[0,1,15,16,30,31,50,51,75,76,100];
assert.deepEqual(boundaries.map(grade),["Unrated","S","S","A","A","B","B","C","C","D","D"]);
for(const n of [-1,15.5,101,Infinity,NaN])assert.equal(grade(n),"Unrated");
const issue=(severity:Severity):AuditIssue=>({
 severity,id:severity,rule:"repeat",title:"Repeated finding",category:"Performance",
 lineHint:"Line 1",explanation:"Repeated work",fixSuggestion:"Reuse the result"
});
const examples:[Severity[],number][]=[
 [["low"],5],[["medium"],12],[["high"],24],
 [["low","high"],27],[["high","low"],27],
 [["medium","medium","medium","medium"],26],
 [Array<Severity>(12).fill("high"),100]
];
for(const [levels,expected] of examples)assert.equal(rating(levels.map(issue)).slopScore,expected);
assert.equal(rating([{...issue("high"),category:"Missing declaration"},issue("medium")]).slopScore,12);

async function checkReports(){
 const cases=[
   ["typescript","export const size = 2","No scored findings"],
   ["typescript","var count = 1","Craft Grade S"],
   ["typescript","export const size = ;","Incomplete"],
   ["python","def identity(x): return x","Incomplete"],
   ["typescript","import {foo} from 'missing-lib'; foo()","Incomplete"],
   ["javascript","// @flow\nexport const value: number = 1","Unsupported"]
 ];
 for(const [language,code,label] of cases){
   const response=await POST(new Request("http://localhost/api/audit",{
     method:"POST",body:JSON.stringify({language,code,mode:"static"})
   }));
   assert.equal(response.status,200);
   const result:AuditResult=await response.json();
   const json=JSON.parse(reportText(result,true));
   assert.equal(scoreLabel(result),label,code);
   assert.equal(json.scoreLabel,label);
   assert.equal(json.slopScore,result.slopScore);
   assert.equal(json.craftGrade,result.craftGrade);
   if(!label.startsWith("Craft"))assert.equal(result.craftGrade,"Unrated");
   assert(reportText(result).includes("Score "+result.slopScore+" / 100 · "+label));
 }
 console.log("11 boundaries, 8 weight cases, 6 API/UI label/export comparisons passed");
}
void checkReports();
