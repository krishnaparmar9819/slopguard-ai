import assert from "node:assert/strict";
import {pythonSyntax} from "../lib/analysis/python-syntax";
assert.equal(pythonSyntax("@decorate\nasync def run():\n    await work()"),null);
assert.equal(pythonSyntax("match item:\n    case 0:\n        pass"),null);
for(const code of ["def run():\npass","@decorate\nreturn 1","def run():\n    await work()","return 1"]){
 assert(pythonSyntax(code)?.message,code);
}
assert.equal(pythonSyntax("raise RuntimeError('must never run')"),null);
