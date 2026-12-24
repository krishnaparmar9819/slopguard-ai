import assert from "node:assert/strict";
import {isolated} from "../lib/isolated";
import {pythonSyntaxStatus} from "../lib/analysis/python-syntax";
import type {AuditResult} from "../types/audit";

async function run(){
 const configured=process.env.SLOPGUARD_SYNTAX_PYTHON;
 assert(configured,"Set SLOPGUARD_SYNTAX_PYTHON before running this test.");
 assert.match(pythonSyntaxStatus().version??"",/^3\.\d+\.\d+$/);
 const files={"fixture.py":"return 1"};
 const analyze=()=>isolated({files,file:"fixture.py",lang:"python"},new AbortController().signal) as Promise<AuditResult>;
 const native=await analyze();
 assert.equal(native.pythonParsers?.syntax,"CPython");
 assert.equal(native.pythonParsers?.cpythonVersion,pythonSyntaxStatus().version);
 assert.match(native.pythonParsers?.lezerVersion??"",/^\d+\./);
 assert.equal(native.verification?.syntax,"FAILED");
 for(const executable of [undefined,configured+".missing"]){
  if(executable===undefined)delete process.env.SLOPGUARD_SYNTAX_PYTHON;
  else process.env.SLOPGUARD_SYNTAX_PYTHON=executable;
  assert.equal(pythonSyntaxStatus().version,undefined);
  const fallback=await analyze();
  assert.equal(fallback.pythonParsers?.syntax,"Lezer");
  assert.equal(fallback.pythonParsers?.cpythonVersion,undefined);
  assert.equal(fallback.coverage,"PARTIAL");
  assert(fallback.observations?.some(note=>note.includes("Limited Python coverage")));
 }
 console.log("Configured CPython, unset interpreter and unavailable interpreter passed");
}
void run();
