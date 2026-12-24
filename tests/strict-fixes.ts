import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {verify} from "../lib/analysis/engine";
import {collectionFix} from "../lib/analysis/python-fix";
import {fixEvidence} from "../lib/fixEvidence";

const entry="import {value} from './INDEX'; export const n=value;";
const project={"main.ts":entry,"index.ts":"export {value} from './model'",
 "model.ts":"export {value} from 'absent-package'"};
const blocked=verify(project,"main.ts","typescript").verification!;
assert.equal(blocked.status,"FAILED");
assert(blocked.unknown?.includes("model.ts TS2307"));
const resolved=verify({...project,"model.ts":"export const value=42","other.ts":project["model.ts"]},
 "main.ts","typescript").verification!;
assert(fixEvidence(resolved).eligible);
console.log("Transitive missing dependency blocked, unrelated missing import isolated");

const python=process.env.SLOPGUARD_MYPY_PYTHON;
if(python){
 for(const code of ["def f(x=[]): return None","def f(x=[]): x.append(1); return x",
  "def f(x=[1]): return x","@wrapper\ndef f(x=[]): return x","def f(x=[], y=2): return x",
  "def f(x=[]): return x\nf()","def f(_missing=[]): return _missing"])
  assert.equal(collectionFix(code),undefined);
 // Only run a generated revision of these developer-owned literals. Nothing
 // from a request, imported project or benchmark corpus enters the subprocess.
 for(const literal of ["[]","{}"]){
  const code="def collect(entries="+literal+"):\n    return entries";
  const result=verify({"fixture.py":code},"fixture.py","python");
  assert(fixEvidence(result.verification).eligible,JSON.stringify(result.verification));
  assert.equal(result.verification?.tests,"NOT RUN");
  const edited=verify({"fixture.py":code},"fixture.py","python",result.refactoredCode.replace("return entries","return None"));
  assert(!fixEvidence(edited.verification).eligible);
  execFileSync(python,["-I","-S","-c",result.refactoredCode+`
first = collect()
assert first == ${literal} and first is not collect()
if isinstance(first,list):
    first.append(7)
else:
    first['a'] = 7
assert collect() == ${literal}
for supplied in (None, [], {}, 0, False, object()):
    assert collect(supplied) is supplied
    assert collect(entries=supplied) is supplied
try:
    collect(1, 2)
except TypeError:
    pass
else:
    raise AssertionError("arity changed")
`],{timeout:3000});
 }
 console.log("Strict mypy and trusted list/dict behavior checks passed");
}else console.log("Optional Python checks NOT RUN. Set SLOPGUARD_MYPY_PYTHON to an isolated interpreter with mypy.");
