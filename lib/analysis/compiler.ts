import {inspectJS,inspectPython} from "./review";
import {trusted} from "./trusted";
import {category} from "./diagnostics";
import {structural,pythonHints} from "./structure";
import {classification,semantic} from "./category";
import ts from "typescript";
import {lezerPythonVersion,pythonSyntax,pythonSyntaxStatus} from "./python-syntax";
import {parse} from "acorn";
import {componentGrammar,grammarDiagnostic,jsxDiagnostic,typescriptGrammar} from "./typescript-grammar";
import {isBuiltin} from "node:module";
import path from "node:path";
import type { AuditIssue } from "@/types/audit";
import { parserFor } from "./scanner";

export type Sources = Record<string,string>;

// A standalone .js upload has no declared parse goal. Accept either standard
// goal, without enabling nonstandard return, await or import options.
function javascriptError(unit:ts.SourceFile){
  const preferred=ts.isExternalModule(unit)?"module":"script";
  let first:SyntaxError|undefined;
  for(const sourceType of [preferred,preferred==="script"?"module":"script"] as const){
    try{
      parse(unit.text,{ecmaVersion:"latest",sourceType});
      return;
    }catch(error){
      if(!(error instanceof SyntaxError))throw error;
      first??=error;
    }
  }
  return first as SyntaxError & {loc:{line:number;column:number}};
}
const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, allowSyntheticDefaultImports:true, esModuleInterop:true,
  allowJs:true, checkJs:true, strict:true, noImplicitAny:false, noUnusedLocals:true,
  allowUnreachableCode:false, noUncheckedSideEffectImports:true, skipLibCheck:true, noEmit:true, types:[], moduleDetection:ts.ModuleDetectionKind.Force
};
const libs = new Map<string,ts.SourceFile>();
const lib = path.dirname(ts.getDefaultLibFilePath(options));
export interface ReviewContext {
 files:Sources; program?:ts.Program; sources?:Map<string,ts.SourceFile>;
 graph?:Map<ts.SourceFile,Set<ts.SourceFile>>;
 diagnostics?:Map<ts.SourceFile,string[]>;
}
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
    if(["linear-membership","loop-allocation","cache-growth","lost-interval","redundant-string"].includes(rule))issues[issues.length-1].category="Performance";
    issues[issues.length-1].severity=rule==="duplicate-body"?"low":"medium";
  }
  if(/\.jsx?$/.test(file)&&/^\s*(?:\/\/|\/\*+)\s*@flow\b/m.test(files[file])){
    add("flow-unsupported",1,1,"Flow syntax is unsupported","Use the original project Flow checker.","Unsupported dialect");
    issues[0].category="Missing declaration";
    return {issues,imports};
  }
  if(file.endsWith(".py")){
    const code=files[file];
    const tree=parserFor(code,"python").parse(code);
    const native=pythonSyntax(code);
    const pythonParsers={syntax:native===undefined?"Lezer" as const:"CPython" as const,
      cpythonVersion:native===undefined?undefined:pythonSyntaxStatus().version,lezerVersion:lezerPythonVersion()};
    if(native)add("syntax",native.line,native.column,native.message,
      "Check Python grammar, indentation and the configured interpreter version.","CPython syntax");
    let lezerGap=false;
    tree.iterate({enter(n){
      if(n.type.isError){
        lezerGap=true;
        if(native!==undefined)return;
        const before=code.slice(0,n.from);
        add("syntax",before.split("\n").length,n.from-before.lastIndexOf("\n"),"Incomplete Python syntax","Check the expression, delimiters and indentation.","Lezer parser");
      }
    }});
    if(native===null&&lezerGap)return {issues,imports,pythonParsers,observations:["CPython accepted the syntax. Structural analysis is limited by the local parser."]};
    const suggestions=issues.length?"":pythonHints(tree.topNode,code,report);
    const observations=issues.some(i=>i.rule==='syntax')?[]:inspectPython(tree.topNode,code,report,files,file);
    return {issues,imports,suggestions,pythonParsers,observations:[
      ...native===undefined?["Limited Python coverage · Lezer "+pythonParsers.lezerVersion+" is checking syntax. "+(pythonSyntaxStatus().reason??"CPython did not complete this check.")]:
        ["Python syntax · CPython "+pythonParsers.cpythonVersion+" · Lezer "+pythonParsers.lezerVersion+" for structural analysis."],
      ...observations]};
  }
  function build(){
  const sources=new Map<string,ts.SourceFile>();
  const directories=new Set(["/"]);
  for(const [name,code] of Object.entries(files)){
    if(name.endsWith(".py"))continue;
    const key="/"+name,prior=context?.sources?.get(key);
    sources.set(key,prior?.text===code?prior:ts.createSourceFile(key,code,options.target!,true));
    for(let i=key.indexOf("/",1);i>=0;i=key.indexOf("/",i+1))directories.add(key.slice(0,i));
  }
  // Only installed compiler libraries and the in-memory project can be resolved.
  const library=trusted(sources);
  const host:ts.CompilerHost={
    getDefaultLibFileName:()=>"/lib.es2022.full.d.ts",
    getCurrentDirectory:()=>"/",getCanonicalFileName:n=>n,useCaseSensitiveFileNames:()=>true,
    getNewLine:()=>"\n",writeFile:()=>{},directoryExists:n=>directories.has(n)||n.startsWith("/node_modules"),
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
  const program=ts.createProgram([...sources.keys(),...library.roots],options,host,context?.program);
  return {sources,program};
  }
  const {sources,program}=context?.files===files&&context.program&&context.sources
    ?{program:context.program,sources:context.sources}:build();
  if(context?.files===files){context.program=program;context.sources=sources}
  const unit=sources.get("/"+file)!;
  const edges:{statement:ts.Node;spec:ts.StringLiteralLike}[]=[];
  const references=new Set<string>();
  const checker=program.getTypeChecker();
  function link(kind:string,node:ts.Node,declaration?:ts.Declaration){
    if(!declaration||references.size>=60)return;
    const origin=declaration.getSourceFile();
    if(origin===unit||!sources.has(origin.fileName))return;
    const from=unit.getLineAndCharacterOfPosition(node.getStart(unit)).line+1;
    const to=origin.getLineAndCharacterOfPosition(declaration.getStart(origin)).line+1;
    references.add(kind+" · line "+from+" → "+origin.fileName.slice(1)+":"+to);
  }
  function collectLinks(statement:ts.Node){
    const spec=ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement)?statement.moduleSpecifier:
      ts.isImportTypeNode(statement)&&ts.isLiteralTypeNode(statement.argument)?statement.argument.literal:
      ts.isCallExpression(statement)&&statement.expression.kind===ts.SyntaxKind.ImportKeyword?statement.arguments[0]:undefined;
    if(spec&&ts.isStringLiteralLike(spec)){
      imports.push(spec.getText(unit));
      edges.push({statement,spec});
    }
    if(sources.size>1&&references.size<60){
      if(ts.isCallExpression(statement)||ts.isNewExpression(statement)){
        link("Call",statement,checker.getResolvedSignature(statement)?.declaration);
      }else if(ts.isTypeReferenceNode(statement)||ts.isExpressionWithTypeArguments(statement)){
        const target=ts.isTypeReferenceNode(statement)?statement.typeName:statement.expression;
        const symbol=checker.getSymbolAtLocation(target);
        const resolved=symbol&&symbol.flags&ts.SymbolFlags.Alias?checker.getAliasedSymbol(symbol):symbol;
        link("Type",statement,resolved?.declarations?.[0]);
      }else if(ts.isIdentifier(statement)&&!ts.isImportSpecifier(statement.parent)&&
        !ts.isExportSpecifier(statement.parent)&&!ts.isImportClause(statement.parent)&&
        !(ts.isCallExpression(statement.parent)&&statement.parent.expression===statement)){
        const symbol=checker.getSymbolAtLocation(statement);
        if(symbol&&symbol.flags&ts.SymbolFlags.Alias){
          const target=checker.getAliasedSymbol(symbol);
          if(target.valueDeclaration&&checker.getTypeAtLocation(statement).getCallSignatures().length)
            link("Function reference",statement,target.valueDeclaration);
        }
      }
    }
    ts.forEachChild(statement,collectLinks);
  }
  collectLinks(unit);
  // Legacy parameter decorators can be omitted from TypeScript's usage accounting.
  const usedInDecorators = new Set<ts.Symbol>();
  const importPositions = new Map<number, ts.Symbol>();
  const decoratorChecker = program.getTypeChecker();
  function collectUsage(node: ts.Node, inDecorator = false): void {
    if (ts.isIdentifier(node)) {
      if (inDecorator || ts.isImportSpecifier(node.parent) || ts.isImportClause(node.parent) || ts.isNamespaceImport(node.parent)) {
        const symbol = decoratorChecker.getSymbolAtLocation(node);
        if (symbol && inDecorator) usedInDecorators.add(symbol);
        else if (symbol) importPositions.set(node.getStart(unit), symbol);
      }
    }
    ts.forEachChild(node, child => collectUsage(child, inDecorator || ts.isDecorator(node)));
  }
  if (unit.text.includes("@")) collectUsage(unit);
  const compilerSyntax=program.getSyntacticDiagnostics(unit);
  const semanticDiagnostics=program.getSemanticDiagnostics(unit);
  const component=/\.[jt]sx$/.test(file);
  const tsGrammar=component?componentGrammar(unit,compilerSyntax):file.endsWith(".ts")?typescriptGrammar(unit):undefined;
  const supplemental=component?semanticDiagnostics.filter(jsxDiagnostic):tsGrammar?semanticDiagnostics.filter(grammarDiagnostic):[];
  // A parser disagreement is a compiler compatibility issue. Retain all
  // compiler diagnostics as blocking evidence, including their exact offsets.
  const disagreement=!!tsGrammar?.accepted&&compilerSyntax.length>0;
  if(tsGrammar?.problem&&!compilerSyntax.length&&!supplemental.length){
    const {loc,message}=tsGrammar.problem;
    add("syntax",loc.line,loc.column+1,message.replace(/ \(\d+:\d+\)$/,""),
      component?"Check JSX tags, component parameters and expression containers in the selected source mode.":
      "Check TypeScript grammar and the surrounding declaration in the selected source mode.",component?"JSX syntax":"TypeScript syntax");
  }
  const plainJS=file.endsWith(".js");
  const failure=plainJS?javascriptError(unit):undefined;
  // Keep existing TS codes when both parsers reject the source.
  const syntax=plainJS&&!failure?[]:compilerSyntax;
  if(failure&&!syntax.length){
    add("syntax",failure.loc.line,failure.loc.column+1,failure.message.replace(/ \(\d+:\d+\)$/,""),
      "Check the ECMAScript grammar at this location and the preceding statement.","ECMAScript syntax");
  }
  if(plainJS&&!failure&&compilerSyntax.length){
    add("js-type-coverage",1,1,"Valid ECMAScript with limited compiler coverage",
      "Check the file in its target runtime. TypeScript could not parse the entire source.","Compiler limitation");
    const limitation=issues[issues.length-1];
    limitation.category="Missing declaration";
    limitation.classification="MISSING TYPE INFORMATION";
    limitation.severity="low";
  }
  const grammar=new Set<ts.Diagnostic>([...(disagreement?[]:syntax),...supplemental]);
  for(const d of [...syntax,...semanticDiagnostics]){
    const imported = d.code === 6133 ? importPositions.get(d.start ?? -1) : undefined;
    if (imported && usedInDecorators.has(imported)) continue;
    const start=unit.getLineAndCharacterOfPosition(d.start??0);
    const end=unit.getLineAndCharacterOfPosition((d.start??0)+(d.length??0));
    const message=ts.flattenDiagnosticMessageText(d.messageText," ");
    add("TS"+d.code,start.line+1,start.character+1,message,
      d.code===2307?"NOT CHECKED ? Missing dependency or declarations in this workspace. Verify the import and version externally.":
      d.code===2339||d.code===2551?"Check the property against the receiver's declared type.":
      d.code===2554?"Match the required argument count.":"Correct the indicated declaration or expression and recheck.",
      grammar.has(d)?"TypeScript syntax":d.code===2307?"Unverified import":"TypeScript compiler",end.line+1);
    const last=issues[issues.length-1];
    const inImport=unit.statements.some(s=>ts.isImportDeclaration(s)&&s.pos<=(d.start??0)&&s.end>(d.start??0));
    last.category=category(d.code,grammar.has(d),inImport);
    if(disagreement&&compilerSyntax.some(item=>item===d)){
      last.category="Runtime concern";
      last.fixSuggestion=component&&file.endsWith(".jsx")&&d.code>=8000&&d.code<8100?
        "Typed component syntax requires TSX. Use a .tsx file or remove the type syntax and recheck.":
        "The TypeScript compiler rejected syntax accepted by the alternate parser. Resolve the compiler error before applying this draft.";
    }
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
    if(last.category==="Incorrect arguments"){
      last.classification="CONFIRMED INVALID API";
      if(d.code===2349||d.code===2351)
        last.fixSuggestion="Check whether the resolved value supports this call or constructor.";
    }
    if(last.category==="Invalid export")last.classification="CONFIRMED INVALID EXPORT";
    if(last.category==="Unresolved import"||last.category==="Missing declaration"){
      last.severity="low";
      last.classification=d.code===2307?"MISSING DEPENDENCY":"MISSING TYPE INFORMATION";
      last.fixSuggestion=last.category==="Unresolved import"?"Check spelling, installation and declaration availability. Package existence is unverified.":"Include the declaration or correct the reference before applying changes.";
    }
  }
  const dependents:string[]=[];
  // Follow only compiler-resolved local edges. Unrelated files must not
  // supply evidence for, or veto, a candidate's dependency closure.
  const dependencyGaps:string[]=[];
  // A draft can change resolution and inferred types in unchanged callers.
  // Share parsed sources but never reuse the original graph or verdicts for it.
  const cache=context?.files===files?context:undefined;
  const graph=cache?(cache.graph??=new Map()):new Map<ts.SourceFile,Set<ts.SourceFile>>();
  const diagnostics=cache?(cache.diagnostics??=new Map()):new Map<ts.SourceFile,string[]>();
  const reached=new Set([unit]);
  function dependencies(source:ts.SourceFile){
    const cached=graph.get(source);
    if(cached)return cached;
    const targets=new Set<ts.SourceFile>();
    function inspect(node:ts.Node){
      if(ts.isStringLiteralLike(node)&&(
        (ts.isImportDeclaration(node.parent)||ts.isExportDeclaration(node.parent))&&node.parent.moduleSpecifier===node||
        ts.isLiteralTypeNode(node.parent)&&ts.isImportTypeNode(node.parent.parent)||
        ts.isCallExpression(node.parent)&&node.parent.expression.kind===ts.SyntaxKind.ImportKeyword)){
        const target=checker.getSymbolAtLocation(node)?.declarations?.[0]?.getSourceFile();
        if(target&&sources.has(target.fileName))targets.add(target);
      }
      ts.forEachChild(node,inspect);
    }
    inspect(source);
    graph.set(source,targets);
    return targets;
  }
  if(sources.size>1)for(const source of reached)for(const target of dependencies(source)){
    if(reached.has(target))continue;
    reached.add(target);
    const errors=[...program.getSyntacticDiagnostics(target),...program.getSemanticDiagnostics(target)];
    for(const d of errors)if(d.category===ts.DiagnosticCategory.Error&&![6133,6192,6196].includes(d.code))
      dependencyGaps.push(target.fileName.slice(1)+" TS"+d.code);
  }
  if(sources.size>1)for(const [name,source] of sources){
    if(source===unit)continue;
    let messages=diagnostics.get(source);
    if(!messages){
      messages=program.getSemanticDiagnostics(source).map(d=>name.slice(1)+" TS"+d.code+" "+ts.flattenDiagnosticMessageText(d.messageText," "));
      diagnostics.set(source,messages);
    }
    for(const message of messages)dependents.push(message);
  }
  const suggestions=compilerSyntax.length||failure?"":structural(unit,checker,report);
  const modules=edges.map(({statement,spec})=>{
    const symbol=checker.getSymbolAtLocation(spec);
    const local=symbol?.declarations?.some(d=>sources.has(d.getSourceFile().fileName)||d.getSourceFile().fileName.startsWith("/node_modules/"));
    const line=unit.getLineAndCharacterOfPosition(statement.getStart()).line+1;
    const end=unit.getLineAndCharacterOfPosition(statement.end).line+1;
    const problems=issues.filter(i=>{
      if(!i.line||i.line<line||i.line>end)return false;
      const offset=unit.getPositionOfLineAndCharacter(i.line-1,(i.column??1)-1);
      return offset>=statement.getStart(unit)&&offset<statement.end;
    });
    if(ts.isStringLiteral(spec)&&spec.text.startsWith("node:")&&!isBuiltin(spec.text)){
      for(const issue of problems.filter(i=>i.rule==="TS2307")){
        issue.classification="UNAVAILABLE NODE BUILTIN";
        issue.fixSuggestion="Check the built-in module name and target Node version. This runtime does not provide it.";
      }
      return spec.getText()+" · UNAVAILABLE NODE BUILTIN";
    }
    const status=problems.some(i=>["TS2305","TS2724","TS2614","TS1192"].includes(i.rule??""))?"CONFIRMED INVALID":
      !local?(spec.getText().slice(1).startsWith(".")?"MISSING DEPENDENCY":"UNVERIFIED"):
      problems.some(i=>i.severity==="high")?"UNVERIFIED":"RESOLVED · CONFIRMED VALID";
    const origin=symbol?.declarations?.find(d=>sources.has(d.getSourceFile().fileName));
    return spec.getText()+" · "+status+(origin?" → "+origin.getSourceFile().fileName.slice(1):"");
  });
  modules.push(...references);
  if(references.size===60)modules.push("Reference display limited to 60 entries.");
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
  return {observations,issues,imports,modules,dependents,dependencyGaps,suggestions,alternative,strategy};
}
