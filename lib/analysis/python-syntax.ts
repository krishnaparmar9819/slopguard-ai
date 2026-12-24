import {spawnSync} from "node:child_process";
import {isAbsolute} from "node:path";

export function pythonSyntax(source:string){
 const executable=process.env.SLOPGUARD_SYNTAX_PYTHON;
 if(!executable||!isAbsolute(executable))return undefined;
 // Compile for diagnostics only. The resulting code object is never executed.
 const result=spawnSync(executable,["-I","-S","-c",`
import json, sys
try:
    compile(sys.stdin.buffer.read().decode("utf-8"), "<source>", "exec", dont_inherit=True)
    print("null")
except SyntaxError as error:
    print(json.dumps({"line": error.lineno or 1, "column": error.offset or 1, "message": error.msg}))
`],{input:source,encoding:"utf8",timeout:1000,maxBuffer:8192,windowsHide:true});
 if(result.status!==0||result.error)return undefined;
 return JSON.parse(result.stdout) as {line:number;column:number;message:string}|null;
}
