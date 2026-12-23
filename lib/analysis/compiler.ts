import {inspectJS,inspectPython} from "./review";
import {trusted} from "./trusted";
import {category} from "./diagnostics";
import {structural,pythonHints} from "./structure";
import {classification,semantic} from "./category";
import ts from "typescript";
import path from "node:path";
import type { AuditIssue } from "@/types/audit";
import { parserFor } from "./scanner";

export type Sources = Record<string,string>;
const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, allowSyntheticDefaultImports:true, esModuleInterop:true,
  allowJs:true, checkJs:true, strict:true, noImplicitAny:false, noUnusedLocals:true,
  allowUnreachableCode:false, noUncheckedSideEffectImports:true, skipLibCheck:true, noEmit:true, types:[], moduleDetection:ts.ModuleDetectionKind.Force
};
const libs = new Map<string,ts.SourceFile>();
const lib = path.dirname(ts.getDefaultLibFilePath(options));
export interface ReviewContext { files:Sources; program?:ts.Program; sources?:Map<string,ts.SourceFile> }
export function diagnose(files:Sources, file:string, context?:ReviewContext) {
  const issues:AuditIssue[]=[];
  const imports:string[]=[];
  function add(rule:string,line:number,column:number,title:string,fix:string,source:string,endLine=line) {
    issues.push({rule,classification:classification(rule),semantic:semantic(rule),id:rule+"-"+line+"-"+column,file,line,endLine,column,lineHint:"Line "+line,
      severity:rule==="TS6133"||rule==="TS6192"?"low":rule==="TS2307"?"medium":"high",
      category:rule==="syntax"?"Syntax error":"Runtime concern",title,explanation:title,fixSuggestion:fix,source});
  }
  function report(rule:string,offset:number,title:string,fix:string){
    const before=files[file].slice(0,offset);
    add(rule,before.split("\n").length,offset-before.lastIndexOf("\n"),title,fix,"Structural check");
    issues[issues.length-1].category=["unsafe-html","shell-command","timer-string","unsafe-deserialization","tls-disabled"].includes(rule)?"Security":rule==="duplicate-body"?"Over-Engineering":"Error Handling";
    if(rule==="object-member"||rule==="python-api")issues[issues.length-1].category="Missing property";
    issues[issues.length-1].severity=rule==="duplicate-body"?"low":"medium";
  }
  if(file.endsWith(".py")){
    const code=files[file];
    const tree=parserFor(code,"python").parse(code);
    tree.iterate({enter(n){
      if(n.type.isError){
        const before=code.slice(0,n.from);
        add("syntax",before.split("\n").length,n.from-before.lastIndexOf("\n"),"Incomplete Python syntax","Check the expression, delimiters and indentation.","Lezer parser");
      }
    }});
    const suggestions=issues.length?"":pythonHints(tree.topNode,code,report);
    if(!issues.some(i=>i.rule==='syntax'))inspectPython(tree.topNode,code,report);
    return {issues,imports,suggestions};
  }
  function build(){
  const sources=new Map<string,ts.SourceFile>();
  for(const [name,code] of Object.entries(files)){
    if(!name.endsWith(".py"))sources.set("/"+name,ts.createSourceFile("/"+name,code,options.target!,true));
  }
  // Only installed compiler libraries and the in-memory project can be resolved.
  const library=trusted(sources);
  const host:ts.CompilerHost={
    getDefaultLibFileName:()=>"/lib.es2022.full.d.ts",
    getCurrentDirectory:()=>"/",getCanonicalFileName:n=>n,useCaseSensitiveFileNames:()=>true,
    getNewLine:()=>"\n",writeFile:()=>{},directoryExists:n=>n==="/"||n.startsWith("/node_modules"),
    fileExists:n=>sources.has(n)||library.read(n)!==undefined,readFile:n=>sources.get(n)?.text??library.read(n),
    getSourceFile(n){
      if(sources.has(n))return sources.get(n);
      if(n.startsWith('/node_modules/'))return library.get(n);
      if(!/^\/lib\.[a-z0-9.]+\.d\.ts$/.test(n))return;
      if(!libs.has(n)){
        const src=ts.sys.readFile(path.join(lib,n.slice(1)));
        if(src)libs.set(n,ts.createSourceFile(n,src,options.target!,true));
      }
      return libs.get(n);
    }
  };
  const program=ts.createProgram([...sources.keys(),...library.roots],options,host);
  return {sources,program};
  }
  const {sources,program}=context?.files===files&&context.program&&context.sources
    ?{program:context.program,sources:context.sources}:build();
  if(context?.files===files){context.program=program;context.sources=sources}
  const unit=sources.get("/"+file)!;
  for(const statement of unit.statements)if(ts.isImportDeclaration(statement))imports.push(statement.moduleSpecifier.getText(unit));
  const syntax=program.getSyntacticDiagnostics(unit);
  for(const d of [...syntax,...program.getSemanticDiagnostics(unit)]){
    const start=unit.getLineAndCharacterOfPosition(d.start??0);
    const end=unit.getLineAndCharacterOfPosition((d.start??0)+(d.length??0));
    const message=ts.flattenDiagnosticMessageText(d.messageText," ");
    add("TS"+d.code,start.line+1,start.character+1,message,
      d.code===2307?"Missing dependency or declarations in this workspace. Verify the import and version externally.":
      d.code===2339||d.code===2551?"Check the property against the receiver's declared type.":
      d.code===2554?"Match the required argument count.":"Correct the indicated declaration or expression and recheck.",
      syntax.some(item=>item===d)?"TypeScript syntax":d.code===2307?"Unverified import":"TypeScript compiler",end.line+1);
    const last=issues[issues.length-1];
    const inImport=unit.statements.some(s=>ts.isImportDeclaration(s)&&s.pos<=(d.start??0)&&s.end>(d.start??0));
    last.category=category(d.code,syntax.some(x=>x===d),inImport);
    if(d.code===2322&&d.start!==undefined){
      const offset=d.start;
      function insideArgument(node:ts.Node):boolean{
        if(offset<node.pos||offset>=node.end)return false;
        if(ts.isCallExpression(node)&&node.arguments.some(a=>a.getStart()<=offset&&a.end>offset))return true;
        return !!ts.forEachChild(node,child=>insideArgument(child)||undefined);
      }
      if(insideArgument(unit)){
        last.category="Incorrect arguments";
        last.fixSuggestion="Check the supplied object's property types against the called function's parameter type.";
      }
    }
    if(last.category==="Missing property")last.classification="CONFIRMED INVALID API";
    if(last.category==="Invalid export")last.classification="CONFIRMED INVALID EXPORT";
    if(last.category==="Unresolved import"||last.category==="Missing declaration"){
      last.severity="low";
      last.classification=last.category==="Unresolved import"?"MISSING DEPENDENCY":"MISSING TYPE INFORMATION";
      last.fixSuggestion=last.category==="Unresolved import"?"Check spelling, installation and declaration availability. Package existence is unverified.":"Include the declaration or correct the reference before applying changes.";
    }
  }
  const dependents:string[]=[];
  if(sources.size>1)for(const [name,source] of sources){
    if(source===unit)continue;
    for(const diagnostic of program.getSemanticDiagnostics(source)){
      dependents.push(name.slice(1)+" TS"+diagnostic.code+" "+ts.flattenDiagnosticMessageText(diagnostic.messageText," "));
    }
  }
  const checker=program.getTypeChecker();
  const suggestions=syntax.length?"":structural(unit,checker,report);
  const modules=unit.statements.filter(ts.isImportDeclaration).map(statement=>{
    const spec=statement.moduleSpecifier;
    const symbol=checker.getSymbolAtLocation(spec);
    const local=symbol?.declarations?.some(d=>sources.has(d.getSourceFile().fileName)||d.getSourceFile().fileName.startsWith("/node_modules/"));
    const line=unit.getLineAndCharacterOfPosition(statement.getStart()).line+1;
    const end=unit.getLineAndCharacterOfPosition(statement.end).line+1;
    const problems=issues.filter(i=>i.line!>=line&&i.line!<=end);
    const status=problems.some(i=>["TS2305","TS2724","TS2614","TS1192"].includes(i.rule??""))?"CONFIRMED INVALID":
      !local?(spec.getText().slice(1).startsWith(".")?"MISSING DEPENDENCY":"UNVERIFIED"):
      problems.some(i=>i.severity==="high")?"UNVERIFIED":"RESOLVED · CONFIRMED VALID";
    return spec.getText()+" · "+status;
  });
  let alternative:string|undefined;
  let strategy="";
  for(const statement of unit.statements){
    if(ts.isImportDeclaration(statement)&&ts.isStringLiteral(statement.moduleSpecifier)){
      const ref=statement.moduleSpecifier.text;
      if(!/^\.\/[\w-]+$/.test(ref))continue;
      const matches=Object.keys(files).filter(n=>n.replace(/\.[jt]sx?$/,"").toLowerCase()===ref.slice(2).toLowerCase()&&!n.endsWith(".py"));
      if(matches.length===1&&issues.some(i=>i.rule==="TS2307"&&i.line===unit.getLineAndCharacterOfPosition(statement.moduleSpecifier.getStart()).line+1)){
        const target="./"+matches[0].replace(/\.[jt]sx?$/,"");
        if(target!==ref){
         alternative=unit.text.slice(0,statement.moduleSpecifier.getStart())+JSON.stringify(target)+unit.text.slice(statement.moduleSpecifier.end);
         strategy="Match the case of a unique local module";
         break;
        }
      }
    }
    if(ts.isVariableStatement(statement)&&statement.declarationList.declarations.length===1){
      const decl=statement.declarationList.declarations[0];
      // Erase only an assertion on a simple, already non-null primitive.
      if(decl.initializer&&ts.isNonNullExpression(decl.initializer)&&ts.isIdentifier(decl.initializer.expression)){
        const expression=decl.initializer.expression;
        const type=checker.getTypeAtLocation(expression);
        if((type.flags&(ts.TypeFlags.NumberLike|ts.TypeFlags.StringLike|ts.TypeFlags.BooleanLike))&&
          unit.text.slice(expression.end,decl.initializer.end)==="!"){
          report("redundant-assertion",expression.end,"Unnecessary non-null assertion","Remove the assertion on this primitive and recheck the inferred type.");
          alternative=unit.text.slice(0,expression.end)+unit.text.slice(decl.initializer.end);
          strategy="Remove a redundant non-null assertion";
        }
      }
      if(!decl.type||!decl.initializer||!ts.isIdentifier(decl.name)||statement.modifiers?.length)continue;
      const inferred=ts.isStringLiteral(decl.initializer)?"string":ts.isNumericLiteral(decl.initializer)?"number":"";
      if(inferred&&["string","number","any"].includes(decl.type.getText())&&inferred!==decl.type.getText()&&
        (statement.declarationList.flags&ts.NodeFlags.Const)){
        alternative=unit.text.slice(0,decl.type.getStart())+inferred+unit.text.slice(decl.type.end);
        strategy="Align a local constant annotation with its literal";
      }
    }
  }
  const {observations,typo}=inspectJS(unit,checker,report);
  if(typo&&!alternative){alternative=typo;strategy="Correct a unique standard member spelling"}
  return {observations,issues,imports,modules,dependents,suggestions,alternative,strategy};
}
