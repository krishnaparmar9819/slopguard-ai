import {spawnSync} from "node:child_process";
import {dirname,isAbsolute,join} from "node:path";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";

let lastPath:string|undefined;
let lastStatus:{version?:string;reason?:string}|undefined;
export function pythonSyntaxStatus(){
 const executable=process.env.SLOPGUARD_SYNTAX_PYTHON;
 if(lastStatus&&lastPath===executable)return lastStatus;
 lastPath=executable;
 if(!executable||!isAbsolute(executable))return lastStatus={reason:"Configure an absolute interpreter path."};
 const probe=spawnSync(executable,["-I","-S","-c","import sys; print(sys.implementation.name, sys.version.split()[0])"],
  {encoding:"utf8",timeout:2000,maxBuffer:8192,windowsHide:true});
 const match=/^cpython (3\.(\d+)\.\d+)\s*$/.exec(probe.stdout??"");
 if(probe.status!==0||probe.error)return lastStatus={reason:"Configured interpreter unavailable."};
 if(!match||Number(match[2])<10)return lastStatus={reason:"CPython 3.10 or newer is required."};
 return lastStatus={version:match[1]};
}

export function lezerPythonVersion(){
 try{
  const resolve=createRequire(join(process.cwd(),"package.json"));
  const manifest=join(dirname(resolve.resolve("@lezer/python")),"..","package.json");
  return JSON.parse(readFileSync(manifest,"utf8")).version as string;
 }catch{return "unavailable"}
}

export function pythonSyntax(source:string){
 const executable=process.env.SLOPGUARD_SYNTAX_PYTHON;
 if(!executable||!pythonSyntaxStatus().version)return undefined;
 // Compile for diagnostics only. The resulting code object is never executed.
 const result=spawnSync(executable,["-I","-S","-c",`
import json, sys
try:
    compile(sys.stdin.buffer.read().decode("utf-8"), "<source>", "exec", dont_inherit=True)
    print("null")
except SyntaxError as error:
    print(json.dumps({"line": error.lineno or 1, "column": error.offset or 1, "message": error.msg}))
`],{input:source,encoding:"utf8",timeout:2500,maxBuffer:8192,windowsHide:true});
 if(result.status!==0||result.error)return undefined;
 try{return JSON.parse(result.stdout) as {line:number;column:number;message:string}|null}
 catch{return undefined}
}
