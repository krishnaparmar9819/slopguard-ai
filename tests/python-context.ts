import assert from "node:assert/strict";
import {verify} from "../lib/analysis/engine";

const support={
 "pkg/bindings.py":"from pickle import loads as decode\nimport os as host\nimport requests as client",
 "pkg/public.py":"from .bindings import (decode as read, host, client)",
 "pkg/text.py":"def title(): return 'news'\ndef items(): return []",
};
const examples:[string,string,string][]=[
 ["unsafe-deserialization","from .public import read as parse\nparse(data)","from .public import read as parse\nparse=custom\nparse(data)"],
 ["unsafe-deserialization","from . import public as api\napi.read(data)","api.read(data)"],
 ["shell-command","import pkg.public as api\nrun=api.host.system\nrun(cmd)","import pkg.public as api\napi.host.system('date')"],
 ["tls-disabled","from pkg.public import client as c\nc.get(url, verify=False)","from pkg.public import client as c\nc.get(url, verify=True)"],
 ["shell-command","from os import system as run\ndef task(): run(cmd)","from os import system as run\ndef task():\n run(cmd)\n run=other"],
 ["unsafe-deserialization","import pickle as p\n[p.loads(x) for x in rows]","import pickle as p\n[p.loads(x) for p in rows]"],
 ["unsafe-deserialization","import pickle as p\n[x for p in rows]\np.loads(blob)","import pickle as p\ndef run(p): p.loads(blob)"],
 ["python-api","from .text import title as name\nname().trim()","from .text import title as name\nname().strip()"],
 ["python-api","from pkg.text import items\nitems().push(1)","from pkg.text import items\nitems().append(1)"],
 ["python-api","'a b'.split().push(2)","client.split().push(2)"],
 ["python-api","def identity(s:str): return s\nidentity('a').trim()","def identity(s): return s\nidentity(obj).trim()"],
 ["tls-disabled","import requests as client\nget=client.get\nget(url,verify=False)","import requests as client\ndef get():\n client.get(url,verify=False)\n import other as client"]
];
const inspect=(code:string,files:Record<string,string>=support)=>
 verify({...files,"pkg/main.py":code},"pkg/main.py","python");
for(const [rule,yes,no] of examples){
 assert(inspect(yes).issues.some(i=>i.rule===rule),yes);
 assert(!inspect(no).issues.some(i=>i.rule===rule),no);
}
for(const files of [
 {"pickle.py":"def loads(x): return x"},
 {"pickle.py":"from another import loads","another.py":"from pickle import loads"},
 {"pickle.py":"def invalid(:"}
] as Record<string,string>[]){
 assert(!inspect("import pickle\npickle.loads(data)",files).issues.some(i=>i.rule==="unsafe-deserialization"));
}
console.log(examples.length+" Python context pairs and 3 local module guards passed");
