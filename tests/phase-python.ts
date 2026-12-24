import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";
const analyze=(code:string)=>verify({"sample.py":code},"sample.py","python");
const cases=[
 ["unsafe-deserialization","import pickle as p\np.loads(blob)","import pickle as p\np = custom\np.loads(blob)"],
 ["unsafe-deserialization","from pickle import load as read\nread(stream)","from pickle import load as read\ndef nested(read): read(stream)"],
 ["shell-command","from os import system as run\nrun(command)","import os as host\nhost.system('date')"],
 ["tls-disabled","import requests as http\nhttp.get(url, verify=False)","import requests as http\nhttp.get('verify=False')"],
 ["python-api","'abc'.strip().toLowerCase()","'abc'.strip().lower()"],
 ["python-api","def up(name: str): return name.toUpperCase()","def up(name: str | None): return name.upper() if name else ''"],
 ["python-api","name='abc'\nname.substring(3)","name='abc'\nname=client\nname.substring(3)"],
 ["python-api","import json as codec\ndef show(): return codec.parse(raw)","import json as codec\ndef show(codec): return codec.parse(raw)"],
 ["python-api","def outer():\n  x='x'\n  def inner(): return x.trim()","def outer():\n  x='x'\n  def inner(x): return x.trim()"],
 ["python-api","items=[]\nitems.push(3)","items=[]\nitems=other\nitems.push(3)"],
 ["python-api","class C:\n  def f(self): return 'abc'.startsWith('a')","class C:\n  def f(self, s): return s.startsWith('a')"]
];
for(const [rule,yes,no] of cases){
 assert(analyze(yes).issues.some(i=>i.rule===rule),yes);
 assert(!analyze(no).issues.some(i=>i.rule===rule),no);
}
for(const code of ["os.system(cmd)","pickle.loads(data)","requests.get(target, verify=False)"]){
 const r=analyze(code);
 assert(!r.issues.some(i=>i.category==="Security"));
 assert(r.observations?.some(s=>s.includes("unresolved Python binding")));
}
assert.equal(analyze("title='test'\ntitle.trim()").issues.find(i=>i.rule==="python-api")?.line,2);
console.log(cases.length+" Python binding pairs, unresolved contexts and positions passed");
