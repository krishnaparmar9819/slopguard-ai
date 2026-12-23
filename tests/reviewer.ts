import ts from "typescript";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
import type {SupportedLanguage} from "../types/audit";
// Read a restricted literal array only. Never import or evaluate the reviewer's file.
const [, ,dir,out]=process.argv;
const read=(name:string)=>readFileSync(join(dir,name),"utf8");
const raw=read("independent-cases.mjs");
assert(raw.length<150000);
const ast=ts.createSourceFile("review.mjs",raw,ts.ScriptTarget.Latest,true);
const expr=ast.statements[0];
assert(ast.statements.length===1&&ts.isExportAssignment(expr)&&ts.isArrayLiteralExpression(expr.expression));
const map:Record<string,string[]>={
 secret:["literal-secret"],sql:["sql-interpolation"],command:["shell-command"],eval:["dynamic-eval","timer-string"],
 html:["unsafe-html","dom-html","react-html"],deserial:["unsafe-deserialization"],tls:["tls-disabled"],
 api:["TS2339","python-api"],import:["TS2307","missing-module"],swallow:["empty-catch","suppressed-error"],
 async:["async-foreach"],resource:["resource-open"],loop:["loop-bound"],effect:["effect-cleanup"]
};
const historical=read("independent-results.jsonl").trim().split(/\r?\n/).map(s=>JSON.parse(s));
const report=["# Reviewer replay","", "Cases SHA-256 "+createHash("sha256").update(raw).digest("hex"),"",
 "Exact category match uses tests/reviewer.ts. A defect needs its designated rule. Any finding flags a clean case. Unrelated reports on defects are visible but do not count as hits. Unresolved import reports indicate missing evidence only. No submitted code ran.","",
 "| ID | Language | Expected | Actual rules | Match | Score | Draft |","|---|---|---|---|---|---|---|"];
const counts=()=>({TP:0,TN:0,FP:0,FN:0});
const baseline=counts(),current=counts(),semantic=counts();
function match(m:ReturnType<typeof counts>,label:string,rules:string[]){
 const outcome=label?(rules.some(x=>map[label].includes(x))?"TP":"FN"):rules.length?"FP":"TN";
 m[outcome]++;return outcome;
}
assert.equal(expr.expression.elements.length,50);
for(const [i,row] of expr.expression.elements.entries()){
 assert(ts.isArrayLiteralExpression(row)&&row.elements.length===4);
 const [id,l,e,s]=row.elements;
 assert(ts.isNumericLiteral(id)&&Number(id.text)===i+1&&ts.isStringLiteral(l)&&ts.isStringLiteral(e)&&ts.isNoSubstitutionTemplateLiteral(s));
 const lang=l.text as SupportedLanguage, label=e.text;
 const f="editor."+({typescript:"ts",javascript:"js",python:"py",react:"tsx"})[lang];
 assert(!f.endsWith("undefined")&&(!label||Object.hasOwn(map,label))&&s.text.length<=20000);
 const old=historical[i];assert(old.id===i+1&&old.lang===lang&&old.exp===label);
 match(baseline,label,old.found.map((a:string[])=>a[0]));
 const r=verify({[f]:s.text},f,lang);
 const rules=r.issues.map(a=>a.rule??"unknown");
 const result=match(current,label,rules);
 match(semantic,label,rules.map(x=>x==="TS2551"?"TS2339":x));
 report.push(["",i+1,lang,label||"clean",rules.join(", ")||"none",result,r.slopScore,r.verification?.status,""].join(" | ").trim());
}
for(const [name,m] of Object.entries({historical:baseline,current,semantic})){
 const {TP,TN,FP,FN}=m;
 const line=name+" · TP "+TP+" TN "+TN+" FP "+FP+" FN "+FN+" · precision "+(TP/(TP+FP)).toFixed(4)+" recall "+(TP/(TP+FN)).toFixed(4)+" F1 "+(2*TP/(2*TP+FP+FN)).toFixed(4);
 console.log(line);report.push("",line);
}
writeFileSync(out,report.join("\n")+"\n",{flag:"wx"});
