import ts from "typescript";
import type {SyntaxNode} from "@lezer/common";

type Report=(rule:string,offset:number,title:string,fix:string)=>void;
export function structural(unit:ts.SourceFile,checker:ts.TypeChecker,report:Report){
 const bodies=new Set<string>();
 const suggestions:string[]=[];
 for(const statement of unit.statements){
  const fn=ts.isFunctionDeclaration(statement)?statement:
    ts.isVariableStatement(statement)?statement.declarationList.declarations[0]?.initializer:undefined;
  if(!fn||!(ts.isFunctionDeclaration(fn)||ts.isArrowFunction(fn)||ts.isFunctionExpression(fn))||!fn.body)continue;
  const name=ts.isVariableStatement(statement)?statement.declarationList.declarations[0].name.getText():fn.name?.text;
  if(!name)continue;
  if(fn.parameters.length===1&&/^[a-zA-Z_$][\w$]*$/.test(name)){
   const type=fn.parameters[0].type?.getText();
   if(type==="number"||type==="string"){
    const values=type==="number"?"[2, 0, -1, Number.MAX_SAFE_INTEGER]":'["sample", "", " ", "é"]';
    suggestions.push('// Compare original and revised exports of '+name+' in a trusted harness.','for (const input of '+values+') {','  expect(await revised.'+name+'(input)).toEqual(await original.'+name+'(input));','}','// Check the documented policy for null and invalid input separately.');
   }
  }
  if(!ts.isBlock(fn.body))continue;
  const body=fn.body;
  const tokens:string[]=[];
  function collect(n:ts.Node){
   if(n.getChildCount()===0)tokens.push(n.getText(unit));
   else for(const child of n.getChildren(unit))collect(child);
  }
  collect(body);
  const signature=JSON.stringify(tokens);
  if(tokens.length>=6&&bodies.has(signature))report("duplicate-body",body.getStart(),"Repeated function body","Compare contracts and side effects before extracting shared logic.");
  bodies.add(signature);
  if(!/\.[jt]sx$/.test(unit.fileName)||!/^([A-Z]|use[A-Z])/.test(name))continue;
  const setters=new Set<ts.Symbol>();
  function visit(n:ts.Node){
   if(ts.isFunctionLike(n)||ts.isClassLike(n))return;
   if(ts.isVariableDeclaration(n)&&ts.isArrayBindingPattern(n.name)&&n.initializer&&ts.isCallExpression(n.initializer)&&
    /^(React\.)?(useState|useReducer)$/.test(n.initializer.expression.getText())){
    const binding=n.name.elements[1];
    if(binding&&ts.isBindingElement(binding)){
     const symbol=checker.getSymbolAtLocation(binding.name);
     if(symbol)setters.add(symbol);
    }
   }
   if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)){
    const symbol=checker.getSymbolAtLocation(n.expression);
    if(symbol&&setters.has(symbol))report("render-update",n.getStart(),"State update during render","Check whether this update can repeat. Derive the value or move the update into an event handler.");
   }
   ts.forEachChild(n,visit);
  }
  visit(body);
 }
 return suggestions.slice(0,5).join("\n");
}

// Narrow, syntax-backed evidence only. No interpreter, filesystem or project imports.
export function pythonHints(root:SyntaxNode,code:string,report:Report){
 const text=(n:SyntaxNode)=>code.slice(n.from,n.to);
 const signatures=new Map<string,string>();
 let suggestion="";
 function check(value:SyntaxNode|null,expected:string,rule:string){
  if(!value||value.nextSibling||!["int","str","bool","float"].includes(expected))return;
  const actual=value.name==="String"&&!/^([bB]|[rR][bB])/.test(text(value))?"str":
   value.name==="Boolean"?"bool":value.name==="Number"&&/^\d+$/.test(text(value))?"int":"";
  if(!actual||expected===actual||(["int","float"].includes(expected)&&actual!=="str"))return;
  report(rule,value.from,"Literal "+actual+" conflicts with annotated "+expected,"Verify this annotation and the supplied value with a Python type checker.");
 }
 for(let node=root.firstChild;node;node=node.nextSibling){
  const annotation=node.getChild("TypeDef")?.getChild("VariableName");
  if(node.name==="AssignStatement"&&annotation)check(node.getChild("AssignOp")?.nextSibling??null,text(annotation),"assignment-type");
  if(node.name==="FunctionDefinition"){
   const name=node.getChild("VariableName"),params=node.getChild("ParamList");
   // Restrict name hints to simple single-return functions without imports or closures.
   const statements=node.getChild("Body")?.getChildren("ReturnStatement")??[];
   if(params&&statements.length===1&&!root.getChild("ImportStatement")&&root.firstChild?.from===node.from&&root.lastChild?.to===node.to){
    const value=statements[0].firstChild?.nextSibling;
    const locals=params.getChildren("VariableName").map(text);
    if(value?.name==="VariableName"&&!value.nextSibling&&name&&text(name)!==text(value)&&!locals.includes(text(value))&&
       !/\b(?:global|nonlocal)\b|=/.test(code)&&locals.some(x=>x.toLowerCase()===text(value).toLowerCase()))
     report("undefined-name",value.from,"Returned name differs from parameter casing","Python names are case-sensitive. Check the spelling against the local parameter.");
   }
   if(annotation)for(const ret of node.getChild("Body")?.getChildren("ReturnStatement")??[])check(ret.firstChild?.nextSibling??null,text(annotation),"return-type");
   if(!name||!params||params.getChild(","))continue;
   const match=/^\(\s*\w+\s*:\s*(int|str|bool|float)\s*\)$/.exec(text(params));
   if(!match)continue;
   signatures.set(text(name),match[1]);
   const values=match[1]==="str"?'["text", "", " "]':match[1]==="bool"?"[True, False]":"[1, 0, -1]";
   suggestion='import pytest\n\n@pytest.mark.parametrize("value", '+values+')\ndef test_revision(value):\n    assert revised.'+text(name)+'(value) == original.'+text(name)+'(value)\n# Check invalid inputs against the documented exception policy.';
  }
  const call=node.getChild("CallExpression");
  if(call?.firstChild?.name==="VariableName"){
   const expected=signatures.get(text(call.firstChild));
   const args=call.getChild("ArgList");
   const value=args?.firstChild?.nextSibling;
   if(expected&&value?.nextSibling?.name===")"){
    const actual=value.name==="String"?"str":value.name==="Number"?"number":"";
    if((actual==="str"&&expected!=="str")||(actual==="number"&&expected==="str"))
      report("argument-type",value.from,"Literal argument may conflict with "+expected,"Compare the argument with the local signature.");
   }
  }
 }
 return suggestion;
}
