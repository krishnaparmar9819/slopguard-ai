import {parse,type ParserOptions} from "@babel/parser";
import ts from "typescript";

// TypeScript runs some grammar checks during binding/checking. Keep the
// original diagnostics and codes. Never promote general type or name errors.
const grammarCodes=new Set([
  1009,1013,1014,1015,1016,1029,1030,1031,1038,1039,1040,1042,1044,
  1063,1070,1071,1089,1092,1093,1094,1095,1096,1097,1098,1099,
  1147,1156,1162,1183,1184,1194,1221,1222,1243,1255,1263,1264,
  1319,2369,2414,2427,2681,
]);
function at(node:ts.Node,pos:number):ts.Node{
  return ts.forEachChild(node,child=>child.pos<=pos&&pos<child.end?at(child,pos):undefined)??node;
}
export function grammarDiagnostic(d:ts.Diagnostic){
  if(d.code===2670&&d.file&&d.start!==undefined){
    const decl=ts.findAncestor(at(d.file,d.start),ts.isModuleDeclaration);
    return !!decl?.body;
  }
  return grammarCodes.has(d.code);
}

type Problem={reasonCode:string;message:string;pos:number;loc:{line:number;column:number}};
function erasedBinding(unit:ts.SourceFile,error:Problem){
  if(!["StrictEvalArgumentsBinding","VarRedeclaration"].includes(error.reasonCode))return false;
  const id=at(unit,error.pos),decl=id.parent;
  if(!decl||!(ts.isTypeAliasDeclaration(decl)||ts.isInterfaceDeclaration(decl))||decl.name!==id)return false;
  if(error.reasonCode==="StrictEvalArgumentsBinding")return true;
  // Repeated erased type aliases are checked by the binder (TS2300).
  // A value-space collision is still an early-error candidate.
  const parent=decl.parent;
  if(!ts.isSourceFile(parent)&&!ts.isModuleBlock(parent)&&!ts.isBlock(parent))return false;
  return parent.statements.some(s=>s!==decl&&(ts.isTypeAliasDeclaration(s)||ts.isInterfaceDeclaration(s))&&
    s.name.text===decl.name.text);
}
function read(unit:ts.SourceFile,legacy:boolean,jsx=false,typed=true):Problem[]{
  const plugins:NonNullable<ParserOptions["plugins"]>=[];
  if(jsx)plugins.push("jsx");
  if(typed)plugins.push(["typescript",{dts:unit.isDeclarationFile}]);
  plugins.push(legacy?"decorators-legacy":"decorators","decoratorAutoAccessors","importAttributes","explicitResourceManagement");
  const options:ParserOptions={
    sourceType:ts.isExternalModule(unit)?"module":"unambiguous",
    allowUndeclaredExports:true,
    errorRecovery:true,
    plugins
  };
  try{
    return (parse(unit.text,options).errors??[]) as unknown as Problem[];
  }catch(error){
    if(!(error instanceof SyntaxError)||!("reasonCode" in error)||!("loc" in error)||!("pos" in error))throw error;
    return [error as Problem];
  }
}

// Babel's dialect and scope checks sometimes reject valid TypeScript. Keep
// compiler ownership of declaration merging, inferred types and plugin gaps.
export function typescriptGrammar(unit:ts.SourceFile,jsx=false,typed=true){
  let errors=read(unit,false,jsx,typed);
  if(errors.some(e=>e.reasonCode==="UnsupportedParameterDecorator"||e.reasonCode==="DecoratorBeforeExport"))
    errors=read(unit,true,jsx,typed);
  const problem=errors.find(e=>![
    "MissingPlugin","MissingOneOfPlugins","OverrideNotInSubClass","UnsupportedImportTypeArgument",
    "InvalidPropertyAccessAfterInstantiationExpression"
  ].includes(e.reasonCode)&&!(jsx&&e.reasonCode==="VarRedeclaration")&&!erasedBinding(unit,e));
  return {accepted:errors.length===0,problem};
}

// In JSX, the compiler owns symbol collisions and retains all declaration
// errors. Expression grammar diagnostics can arrive during semantic checking.
const jsxGrammarCodes=new Set([1100,17000,17001,17012,17013,18007,2337]);
export function jsxDiagnostic(d:ts.Diagnostic){
  return jsxGrammarCodes.has(d.code)||grammarDiagnostic(d);
}
export function componentGrammar(unit:ts.SourceFile,syntax:readonly ts.Diagnostic[]){
  const typed=unit.fileName.endsWith(".tsx");
  try{
    const primary=typescriptGrammar(unit,true,typed);
    // Some component sources have a JSX extension but contain type syntax.
    // Confirm a complete TSX parse before reporting a source-mode mismatch.
    if(!typed&&!primary.accepted&&syntax.some(d=>d.code===8010||d.code===8004)){
      const alternate=typescriptGrammar(unit,true,true);
      if(alternate.accepted)return alternate;
    }
    return primary;
  }catch(error){
    // Babel decodes numeric JSX entities during parsing. A Unicode range
    // exception is not a grammar verdict. Retain the TS parser's diagnostics.
    if(error instanceof RangeError&&error.message.startsWith("Invalid code point"))return undefined;
    throw error;
  }
}
