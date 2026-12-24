import {spawnSync} from "node:child_process";
import {isAbsolute} from "node:path";
import {parser} from "@lezer/python";
import type {SyntaxNode} from "@lezer/common";

function children(node:SyntaxNode){
 const result:SyntaxNode[]=[];
 for(let n=node.firstChild;n;n=n.nextSibling)result.push(n);
 return result;
}

// Only a standalone, undecorated identity function has a known return contract.
// No uploaded expression or import is spliced into the generated module.
export function collectionFix(source:string){
 if(!process.env.SLOPGUARD_MYPY_PYTHON||source.length>2000)return;
 const [fn,other]=children(parser.parse(source).topNode);
 if(other||fn?.name!=="FunctionDefinition")return;
 const parts=children(fn);
 if(parts.map(n=>n.name).join()!=="def,VariableName,ParamList,Body")return;
 const args=children(parts[2]),body=children(parts[3]);
 if(args.length!==5||args[1].name!=="VariableName"||args[2].name!=="AssignOp"||
    body.length!==2||body[1].name!=="ReturnStatement")return;
 const text=(n:SyntaxNode)=>source.slice(n.from,n.to);
 const name=text(parts[1]),param=text(args[1]);
 const returned=children(body[1]);
 if(returned.length!==2||returned[1].name!=="VariableName"||text(returned[1])!==param)return;
 if(![name,param].every(id=>/^[A-Za-z_]\w{0,63}$/.test(id)&&
    !["object","list","dict","overload","TypeVar","_T","_missing"].includes(id)))return;
 const value=text(args[3]);
 const kind=/^\[\s*\]$/.test(value)?"list":/^\{\s*\}$/.test(value)?"dict":undefined;
 if(!kind)return;
 return [
  "from typing import TypeVar, overload",
  "_T = TypeVar('_T')",
  "_missing = object()",
  "",
  "@overload",
  "def "+name+"("+param+": _T) -> _T: ...",
  "@overload",
  "def "+name+"() -> "+(kind==="list"?"list[object]":"dict[object, object]")+": ...",
  "def "+name+"("+param+": object = _missing) -> object:",
  "    if "+param+" is _missing:",
  "        return "+(kind==="list"?"[]":"{}"),
  "    return "+param,
 ].join("\n");
}

// Only call for an exact regeneration. No user config, plugins or site imports.
export function checkCollectionFix(source:string,candidate:string){
 const python=process.env.SLOPGUARD_MYPY_PYTHON;
 if(!python||!isAbsolute(python)||candidate!==collectionFix(source))return "UNSUPPORTED";
 const result=spawnSync(python,["-I","-m","mypy","--strict","--config-file=",
  "--no-site-packages","--no-incremental","--cache-dir="+(process.platform==="win32"?"nul":"/dev/null"),
  "--python-version","3.11","-c",candidate],{
   timeout:12000,killSignal:"SIGKILL",maxBuffer:65536,windowsHide:true,
   env:{NODE_ENV:"production",SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,
    USERPROFILE:process.env.USERPROFILE,LOCALAPPDATA:process.env.LOCALAPPDATA,
    TEMP:process.env.TEMP,TMP:process.env.TMP}
 });
 if(result.error||result.signal)return "UNSUPPORTED";
 if(result.status===0&&result.stdout.toString().includes("Success: no issues found in 1 source file"))return "PASSED";
 return result.status===1?"FAILED":"UNSUPPORTED";
}
