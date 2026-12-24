import ts from "typescript";
import {performanceChecks} from "./performance";
import type {SyntaxNode} from "@lezer/common";
import {parser as pythonParser} from "@lezer/python";
type Report=(rule:string,at:number,title:string,fix:string)=>void;

const placeholder = /^(?:todo|fixme|implement me|not implemented(?: yet)?|method not implemented)[.!]?$/i;

function branchReturn(statement:ts.Statement):ts.Expression|undefined {
  if(ts.isBlock(statement)&&statement.statements.length===1)statement=statement.statements[0];
  return ts.isReturnStatement(statement)?statement.expression:undefined;
}

export function inspectJS(unit:ts.SourceFile,checker:ts.TypeChecker,report:Report){
 function sameBinding(a:ts.Expression,b:ts.Expression):boolean{
  if(ts.isPropertyAccessExpression(a)&&ts.isPropertyAccessExpression(b))
   return a.name.text===b.name.text&&sameBinding(a.expression,b.expression);
  if(ts.isIdentifier(a)&&ts.isIdentifier(b))
   return a.text===b.text&&checker.getSymbolAtLocation(a)===checker.getSymbolAtLocation(b);
  return a.kind===ts.SyntaxKind.ThisKeyword&&b.kind===a.kind;
 }
 const reportedLoops=new Set<ts.ForStatement>();
 // Script globals can collide with DOM declarations even when a local
 // constant supplies its own implementation. Never suppress a timer alias.
 const localMethods=new Set<string>();
 for(const statement of unit.statements){
  if(!ts.isVariableStatement(statement)||!(statement.declarationList.flags&ts.NodeFlags.Const))continue;
  for(const decl of statement.declarationList.declarations){
   if(!ts.isIdentifier(decl.name)||!decl.initializer||!ts.isObjectLiteralExpression(decl.initializer))continue;
   for(const prop of decl.initializer.properties){
    if(ts.isMethodDeclaration(prop)&&ts.isIdentifier(prop.name)&&prop.body)
     localMethods.add(decl.name.text+"."+prop.name.text);
   }
  }
 }
 function inspectRead(read:ts.ElementAccessExpression){
  const parent=read.parent;
  if(ts.isBinaryExpression(parent)&&parent.left===read&&parent.operatorToken.kind===ts.SyntaxKind.EqualsToken)return;
  if(ts.isDeleteExpression(parent))return;
  function matches(test:ts.Expression,operator:ts.SyntaxKind){
   return ts.isBinaryExpression(test)&&test.operatorToken.kind===operator&&
    ts.isPropertyAccessExpression(test.right)&&test.right.name.text==="length"&&
    sameBinding(test.left,read.argumentExpression)&&sameBinding(test.right.expression,read.expression);
  }
  for(let child:ts.Node=read;child.parent;child=child.parent){
   const scope=child.parent;
   if(ts.isFunctionLike(scope))return;
   if(ts.isIfStatement(scope)&&scope.thenStatement===child&&matches(scope.expression,ts.SyntaxKind.LessThanToken))return;
   if(ts.isForStatement(scope)&&scope.statement===child&&scope.condition&&
      matches(scope.condition,ts.SyntaxKind.LessThanEqualsToken)&&!reportedLoops.has(scope)){
    reportedLoops.add(scope);
    report("loop-bound",scope.condition.getStart(),"Inclusive bound can read past the last element","Use a strict upper bound or iterate over elements.");
   }
  }
 }
 function knownNumber(expr:ts.Expression){
  const type=checker.getTypeAtLocation(expr);
  return type.isNumberLiteral()?type.value:undefined;
 }

 function checkAccess(n:ts.PropertyAccessExpression|ts.ElementAccessExpression|ts.CallExpression){
  let receiver:ts.Expression=n.expression;
  while(ts.isParenthesizedExpression(receiver))receiver=receiver.expression;
  if(ts.isNonNullExpression(receiver)&&!ts.isOptionalChain(n)){
   const type=checker.getTypeAtLocation(receiver.expression);
   const members=type.isUnion()?type.types:[type];
   if(members.some(t=>t.flags & (ts.TypeFlags.Null|ts.TypeFlags.Undefined)))
    report("nullable-assertion",receiver.getStart(),"Non-null assertion hides a possible missing value","Guard the receiver or use optional chaining before access.");
  }
  if(!ts.isElementAccessExpression(n)||ts.isDeleteExpression(n.parent)||
     (ts.isBinaryExpression(n.parent)&&n.parent.left===n))return;
  let size=ts.isArrayLiteralExpression(receiver)&&!receiver.elements.some(ts.isSpreadElement)
   ?receiver.elements.length:ts.isStringLiteralLike(receiver)?receiver.text.length:undefined;
  if(size===undefined&&ts.isIdentifier(receiver)){
   const type=checker.getTypeAtLocation(receiver);
   const choices=type.isUnion()?type.types:[type];
   if(choices.every(t=>t.isStringLiteral())){
    // A read is out of bounds only if it fails for every possible string.
    size=choices.reduce((max,t)=>Math.max(max,t.value.length),0);
   }
  }
  if(size===undefined)return;
  const index=knownNumber(n.argumentExpression);
  if(index!==undefined&&(!Number.isInteger(index)||index<0||index>=size))
   report("invalid-index",n.argumentExpression.getStart(),"Index falls outside the literal sequence","Check the length and use an integer index starting at zero.");
 }

 function checkRange(call:ts.CallExpression){
  const target=call.expression;
  if(!ts.isPropertyAccessExpression(target)||!call.arguments.length)return;
  const name=target.name.text;
  if(!["repeat","toFixed","toPrecision","toExponential"].includes(name))return;
  const type=checker.getTypeAtLocation(target.expression);
  const primitive=name==="repeat"?ts.TypeFlags.StringLike:ts.TypeFlags.NumberLike;
  if(!(type.flags & primitive))return;
  const argument=call.arguments[0];
  const value=knownNumber(argument);
  if(value===undefined)return;
  const minimum=name==="toPrecision"?1:0;
  const maximum=name==="repeat"?Infinity:100;
  const count=Math.trunc(value);
  if(count<minimum||count>maximum)
   report("argument-range",argument.getStart(),name+" argument can throw RangeError",
    name==="repeat"?"Use a nonnegative repetition count.":"Use a precision between "+minimum+" and 100.");
 }
 function compareResults(left?:ts.Expression,right?:ts.Expression){
  if(!left||!right||left.kind!==right.kind)return;
  if(!(ts.isStringLiteral(left)||ts.isNumericLiteral(left)||
    left.kind===ts.SyntaxKind.TrueKeyword||left.kind===ts.SyntaxKind.FalseKeyword||
    left.kind===ts.SyntaxKind.NullKeyword))return;
  if(left.getText()===right.getText())
   report("identical-branches",right.getStart(),"Both branches return the same literal","Check the expected result for each path before simplifying the condition.");
 }
 const observations=new Set<string>();
 let typo:string|undefined;
 function reactHook(target:ts.Expression){
  if(!ts.isIdentifier(target)&&!ts.isPropertyAccessExpression(target))return;
  const ref=ts.isIdentifier(target)?target:target.expression;
  const decl=checker.getSymbolAtLocation(ref)?.declarations?.[0];
  if(!decl||!(ts.isImportSpecifier(decl)||ts.isNamespaceImport(decl)||ts.isImportClause(decl)))return;
  const statement=ts.findAncestor(decl,ts.isImportDeclaration);
  if(!statement||!ts.isStringLiteral(statement.moduleSpecifier)||statement.moduleSpecifier.text!=="react")return;
  if(ts.isImportSpecifier(decl))return (decl.propertyName??decl.name).text;
  return ts.isPropertyAccessExpression(target)?target.name.text:undefined;
 }
 function checkCleanup(callback:ts.Expression){
  if(!(ts.isArrowFunction(callback)||ts.isFunctionExpression(callback))||!ts.isBlock(callback.body))return;
  const timers=new Set<ts.Symbol>();
  for(const stmt of callback.body.statements){
   if(ts.isVariableStatement(stmt))for(const decl of stmt.declarationList.declarations){
    const init=decl.initializer;
    if(!init||!ts.isCallExpression(init)||!/^(window\.)?setInterval$/.test(init.expression.getText()))continue;
    const sym=checker.getSymbolAtLocation(decl.name);
    if(sym)timers.add(sym);
   }
   if(!ts.isReturnStatement(stmt)||!stmt.expression||!(ts.isArrowFunction(stmt.expression)||ts.isFunctionExpression(stmt.expression)))continue;
   function cleanup(node:ts.Node){
    if(ts.isCallExpression(node)&&/^(window\.)?clearInterval$/.test(node.expression.getText())){
     const arg=node.arguments[0];
     if(arg&&ts.isBinaryExpression(arg)&&[ts.SyntaxKind.PlusToken,ts.SyntaxKind.MinusToken].includes(arg.operatorToken.kind)&&ts.isNumericLiteral(arg.right)&&Number(arg.right.text)!==0){
      const sym=checker.getSymbolAtLocation(arg.left);
      if(sym&&timers.has(sym))report("effect-cleanup",arg.getStart(),"Cleanup offsets the interval handle","Pass the original handle to clearInterval unchanged.");
     }
    }
    ts.forEachChild(node,cleanup);
   }
   cleanup(stmt.expression.body);
  }
 }
 function comparison(expr:ts.Expression){
  while(ts.isParenthesizedExpression(expr))expr=expr.expression;
  if(!ts.isBinaryExpression(expr)||!ts.isIdentifier(expr.left))return;
  const value=expr.right;
  if(!ts.isStringLiteral(value)&&!ts.isNumericLiteral(value))return;
  return {name:expr.left.text,op:expr.operatorToken.getText(),value:ts.isNumericLiteral(value)?Number(value.text):value.text};
 }
 function checkLogic(expr:ts.BinaryExpression){
  const op=expr.operatorToken.getText();
  if(op==="/"||op==="%"){
   let divisor=expr.right;
   while(ts.isParenthesizedExpression(divisor))divisor=divisor.expression;
   if(knownNumber(divisor)===0)
    report("zero-divisor",divisor.getStart(),"Zero divisor can produce Infinity or NaN","Check the denominator and define the zero case explicitly.");
   return;
  }
  if(op!=="&&"&&op!=="||")return;
  const a=comparison(expr.left),b=comparison(expr.right);
  if(!a||!b||a.name!==b.name)return;
  if(a.value===b.value&&((a.op==="==="&&b.op==="!==")||(a.op==="!=="&&b.op==="==="))){
   report("contradictory-condition",expr.getStart(),op==="&&"?"Opposite comparisons cannot both hold":"Opposite comparisons always cover both outcomes","Check the compared values and the intended logical operator.");
   return;
  }
  const alwaysTrue=op==="||"&&a.op==="!=="&&b.op==="!=="&&a.value!==b.value;
  const different=op==="&&"&&a.op==="==="&&b.op==="==="&&a.value!==b.value;
  const [lower,upper]=a.op.startsWith(">")?[a,b]:[b,a];
  const impossible=op==="&&"&&lower.op.startsWith(">")&&upper.op.startsWith("<")&&
   typeof lower.value==="number"&&typeof upper.value==="number"&&
   (lower.value>upper.value||(lower.value===upper.value&&(lower.op===">"||upper.op==="<")));
  if(alwaysTrue||different||impossible)
   report("contradictory-condition",expr.getStart(),alwaysTrue?"At least one inequality always holds":"These comparisons cannot both hold for a stable value","Check the bounds and whether the conditions should use AND or OR.");
 }
 const performanceReview=performanceChecks(checker,report);
 function visit(n:ts.Node){
  performanceReview.observe(n);
  if(ts.isPropertyAccessExpression(n)||ts.isElementAccessExpression(n)||ts.isCallExpression(n))checkAccess(n);
  if(ts.isCallExpression(n))checkRange(n);
  if(ts.isConditionalExpression(n))compareResults(n.whenTrue,n.whenFalse);
  if(ts.isIfStatement(n)&&n.elseStatement)compareResults(branchReturn(n.thenStatement),branchReturn(n.elseStatement));
  const returned=ts.isReturnStatement(n)?n.expression:ts.isArrowFunction(n)?n.body:undefined;
  if(returned&&ts.isStringLiteralLike(returned)&&placeholder.test(returned.text.trim()))
   report("placeholder-return",returned.getStart(),"Return value looks like a placeholder","Check the function contract and replace the marker with the expected result.");
  if(ts.isThrowStatement(n)&&ts.isBlock(n.parent)&&n.parent.statements.length===1&&ts.isFunctionLike(n.parent.parent)){
   const error=n.expression;
   if((ts.isNewExpression(error)||ts.isCallExpression(error))&&error.expression.getText()==="Error"){
    const message=error.arguments?.[0];
    if(message&&ts.isStringLiteralLike(message)&&placeholder.test(message.text.trim()))
     report("incomplete-implementation",n.getStart(),"Function only throws an implementation placeholder","Implement the operation or explicitly declare the abstract contract.");
   }
  }
  if(ts.isBinaryExpression(n))checkLogic(n);
  if(ts.isIfStatement(n)||ts.isWhileStatement(n)||ts.isDoStatement(n)){
   const test=n.expression;
   if(ts.isBinaryExpression(test)&&test.operatorToken.kind===ts.SyntaxKind.EqualsToken)
    report("condition-assignment",test.getStart(),"Assignment used as a condition","Use a comparison or parenthesize an intentional assignment.");
   if(ts.isIfStatement(n)&&ts.isIfStatement(n.parent)&&n.parent.elseStatement===n){
    const a=comparison(n.parent.expression),b=comparison(test);
    if(a&&b&&a.name===b.name&&a.op===b.op&&a.value===b.value&&["===","!=="].includes(a.op))
     report("repeated-branch",test.getStart(),"Earlier branch already tested this condition","Check which value this branch should handle.");
   }
  }
  if(ts.isCaseBlock(n)){
   const seen=new Set<string|number>();
   for(const clause of n.clauses){
    if(!ts.isCaseClause(clause))continue;
    const key=clause.expression;
    if(!ts.isNumericLiteral(key)&&!ts.isStringLiteral(key))continue;
    const value=ts.isNumericLiteral(key)?Number(key.text):key.text;
    if(seen.has(value))report("duplicate-case",key.getStart(),"Duplicate case cannot be selected directly","Check the case value and preserve intentional fallthrough.");
    seen.add(value);
   }
  }
  if(ts.isPropertyAccessExpression(n)&&unit.fileName.endsWith(".js")&&ts.isParenthesizedExpression(n.expression)){
   const obj=n.expression.expression;
   if(ts.isObjectLiteralExpression(obj)&&obj.properties.every(p=>ts.isPropertyAssignment(p)&&ts.isIdentifier(p.name)&&p.name.text!=="__proto__")&&
     !checker.getTypeAtLocation(obj).getProperty(n.name.text)&&!(n.name.text in Object.prototype))
    report("object-member",n.name.getStart(),"Property "+n.name.text+" is absent from this literal","Check the member name against the keys declared in this object.");
  }
  if(ts.isCatchClause(n)&&ts.isTryStatement(n.parent)&&n.parent.tryBlock.statements.some(s=>
   ts.isExpressionStatement(s)&&ts.isAwaitExpression(s.expression))&&n.block.statements.length===1){
   const first=n.block.statements[0];
   if(ts.isReturnStatement(first)&&first.expression?.kind===ts.SyntaxKind.NullKeyword)
    report("suppressed-error",n.getStart(),"All caught errors collapse to null","Document the fallback and propagate unexpected failures.");
  }
  if(ts.isElementAccessExpression(n))inspectRead(n);
  if(ts.isCallExpression(n)){
   const target=n.expression,name=target.getText(),arg=n.arguments[0];
   const flag=(id:string,text:string,fix:string)=>report(id,n.getStart(),text,fix);
   if(ts.isPropertyAccessExpression(target)&&target.name.text==="catch"&&arg&&
      ts.isPropertyAccessExpression(arg)&&arg.expression.getText()==="console"&&arg.name.text==="error"&&
      !/^(?:(?:window|globalThis)\.)?fetch\s*\(/.test(target.expression.getText())&&
      checker.getTypeAtLocation(target.expression).getProperty("then"))
     flag("logging-only-catch","Rejection is only logged","Propagate the failure or recover explicitly. Avoid writing sensitive error data to logs.");
   const hook=reactHook(target);
   if(hook&&/^use[A-Z]/.test(hook)){
    for(let p:ts.Node=n.parent;p&&!ts.isFunctionLike(p);p=p.parent){
     if(ts.isIfStatement(p)||ts.isConditionalExpression(p)||ts.isIterationStatement(p,false)||ts.isSwitchStatement(p)){
      flag("conditional-hook","Hook order can change between renders","Move the hook to the component's top level and put the condition inside its callback.");
      break;
     }
    }
    if(hook==="useEffect"&&arg)checkCleanup(arg);
   }
   if(ts.isPropertyAccessExpression(target)){
    const type=checker.getTypeAtLocation(target.expression);
    const member=target.name.text;
    if(member==="forEach"&&arg&&(ts.isArrowFunction(arg)||ts.isFunctionExpression(arg))&&arg.modifiers?.some(m=>m.kind===ts.SyntaxKind.AsyncKeyword)&&
       !checker.getPropertyOfType(checker.getTypeAtLocation(n),"then"))
     flag("async-foreach","forEach discards callback promises","Await a for…of loop or collect promises with Promise.all.");
    if(member==="insertAdjacentHTML"||name==="document.write")
     flag("unsafe-html","Markup is interpreted by the browser","Use text nodes or a reviewed HTML sanitizer.");
    if(target.expression.getText()==="Math"&&!type.getProperty(member)&&checker.getSymbolAtLocation(target.expression)?.declarations?.every(d=>d.getSourceFile().isDeclarationFile)){
     const matches=checker.getPropertiesOfType(type).filter(p=>p.name.length+1===member.length&&
       [...member].some((c,i)=>i>0&&c===member[i-1]&&member.slice(0,i)+member.slice(i+1)===p.name));
     if(matches.length===1)typo=unit.text.slice(0,target.name.getStart())+matches[0].name+unit.text.slice(target.name.end);
    }
    if(type.flags&ts.TypeFlags.StringLike&&!type.getProperty(member)){
     const matches=checker.getPropertiesOfType(type).filter(p=>p.name.toLowerCase()===member.toLowerCase());
     if(matches.length===1)typo=unit.text.slice(0,target.name.getStart())+matches[0].name+unit.text.slice(target.name.end);
    }
   }
   if(arg&&/^(?:(?:window|globalThis)\.)?set(Timeout|Interval)$/.test(name)&&
     !localMethods.has(name)&&checker.getResolvedSignature(n)?.declaration?.getSourceFile().hasNoDefaultLib&&
     (checker.getTypeAtLocation(arg).flags&ts.TypeFlags.StringLike||ts.isTemplateExpression(arg)))
    flag("timer-string","Timer interprets source text","Pass a callback instead of a string.");
   if(arg&&/(^|\.)(exec|execSync)$/.test(name)&&/['"](?:node:)?child_process['"]/.test(unit.text)&&!ts.isStringLiteralLike(arg))
    flag("shell-command","Dynamic shell command","Use a fixed executable and validated separate arguments.");
   if(/^(?:(?:window|globalThis)\.)?fetch$/.test(name)&&!checker.getSymbolAtLocation(target)?.declarations?.some(d=>d.getSourceFile()===unit)){
    let root:ts.Node=n;
    while(ts.isPropertyAccessExpression(root.parent)||ts.isCallExpression(root.parent)&&root.parent.expression===root)root=root.parent;
    const logging=/\.catch\(\s*(?:console\.(?:error|warn|log)|[^{}]*=>\s*\{?\s*console\.(?:error|warn|log)\([^)]*\);?\s*\}?)\s*\)$/.test(root.getText());
    if(logging||root===n&&ts.isExpressionStatement(root.parent))
      flag("fetch-policy","Response handling is incomplete","Check HTTP status and choose an explicit fallback, notification or propagation policy. Logging alone leaves recovery unclear.");
    observations.add(logging?"Network failures are logged only. HTTP errors can still resolve.":"Check network rejection and HTTP status separately. Recovery, cancellation and user notification depend on caller behavior.");
   }
  }
  ts.forEachChild(n,visit);
 }
 visit(unit);
 performanceReview.finish();
 return {observations:[...observations],typo};
}

type Scope=Map<string,string>;
export function inspectPython(root:SyntaxNode,source:string,report:Report,
 files:Record<string,string>={},file="",modules=new Map<string,Scope|null>()){
 const text=(node:SyntaxNode)=>source.slice(node.from,node.to);
 modules.set(file,null);
 const notes=new Set<string>();
 const known=new Set(["os","pickle","requests","json"]);
 function moduleBinding(spec:string):string{
  const dots=spec.match(/^\.+/)?.[0].length??0;
  const folder=file.split("/").slice(0,-1);
  if(dots>folder.length)return "";
  const parts=dots?folder.slice(0,folder.length-dots+1):[];
  const path=[...parts,...spec.slice(dots).split(".").filter(Boolean)].join("/");
  const matches=[path+".py",path+"/__init__.py"].filter(p=>Object.hasOwn(files,p));
  if(!matches.length)return !dots&&known.has(spec)?spec:"";
  if(matches.length>1){notes.add("NOT CHECKED - ambiguous Python module "+spec);return ""}
  const target=matches[0];
  if(!modules.has(target)){
   const code=files[target],tree=pythonParser.parse(code);
   let invalid=false;
   tree.iterate({enter(n){if(n.type.isError)invalid=true}});
   if(invalid)modules.set(target,null);
   else inspectPython(tree.topNode,code,()=>{},files,target,modules);
  }
  if(!modules.get(target)){notes.add("NOT CHECKED - cyclic or invalid Python module "+spec);return ""}
  return "#module:"+target;
 }
 function member(base:string,key:string){
  if(base.startsWith("#module:"))return modules.get(base.slice(8))?.get(key)??"";
  return base?base+"."+key:"";
 }
 const methods=new Map(Object.entries({
  toUpperCase:"upper",toLowerCase:"lower",trim:"strip",trimStart:"lstrip",trimEnd:"rstrip",
  startsWith:"startswith",endsWith:"endswith",indexOf:"find",lastIndexOf:"rfind",
  replaceAll:"replace",splitLines:"splitlines",includes:"the in operator",contains:"the in operator",
  charAt:"indexing",substring:"slicing",substr:"slicing",length:"len"
 }));
 const returnsString=new Set(["strip","lstrip","rstrip","capitalize","casefold","center","expandtabs","format","format_map","join","lower","ljust","removeprefix","removesuffix","replace","rjust","swapcase","title","translate","upper","zfill"]);
 function infer(node:SyntaxNode|null,scope:Scope,depth=0):string{
  if(!node||depth>24)return "";
  if(node.name==="VariableName")return scope.get(text(node))??"";
  if(node.name==="String"&&!/^[br]*b/i.test(text(node))||node.name==="FormatString")return "#str";
  if(node.name==="ArrayExpression")return "#list";
  if(node.name==="BinaryExpression"&&node.firstChild?.nextSibling?.name==="ArithOp"&&
     text(node.firstChild.nextSibling)==="+"){
   const left=infer(node.firstChild,scope,depth+1);
   if((left==="#str"||left==="#list")&&left===infer(node.lastChild,scope,depth+1))return left;
  }
  if(node.name==="ParenthesizedExpression")return infer(node.firstChild?.nextSibling??null,scope,depth+1);
  if(node.name==="MemberExpression"&&node.lastChild?.name==="PropertyName"){
   const base=infer(node.firstChild,scope,depth+1);
   return member(base,text(node.lastChild));
  }
  if(node.name==="CallExpression"){
   if(node.firstChild?.name==="VariableName"){
    const name=text(node.firstChild);
    if((name==="str"||name==="list")&&!scope.has(name))return "#"+name;
   }
   const method=infer(node.firstChild,scope,depth+1);
   if(method==="#returns:str"||method==="#returns:list")return "#"+method.slice(9);
   if(method==="#str.split"||method==="#str.splitlines"||method==="#str.rsplit")return "#list";
   if(method.startsWith("#str.")&&returnsString.has(method.slice(5)))return "#str";
  }
  return "";
 }
 function imports(s:string,scope:Scope,declarationsOnly=false){
  const match=/^(?:from\s+([.\w]+)\s+)?import\s+([\s\S]+)/.exec(s);
  if(!match)return;
  const [,module,items]=match;
  for(const part of items.replace(/#[^\n]*|[()]/g,"").split(",")){
   if(part.trim()==="*"){for(const key of scope.keys())scope.set(key,"");continue}
   const item=/^\s*([\w.]+)(?:\s+as\s+(\w+))?\s*$/.exec(part);
   if(!item)continue;
   const [,name,alias]=item;
   const key=alias??name.split(".")[0];
   if(declarationsOnly){scope.set(key,"");continue}
   let origin="";
   if(module){
    const parent=moduleBinding(module);
    origin=member(parent,name);
    if(!origin&&(!parent||parent.startsWith("#module:"))&&
       !modules.get(parent.slice(8))?.has(name))
     origin=moduleBinding(module+(module.endsWith(".")?"":".")+name);
   }else origin=moduleBinding(alias?name:key);
   scope.set(key,origin);
   if(!origin)notes.add("NOT CHECKED - unresolved Python import "+key+".");
  }
 }
 // Python decides function-local names for the whole body, even before
 // their first assignment. Never borrow an outer import through that gap.
 function reserveLocals(body:SyntaxNode,inner:Scope){
  const shared=new Set<string>();
  body.cursor().iterate(n=>{
   const node=n.node;
   if(n.name==="ScopeStatement"){
    for(const id of node.getChildren("VariableName"))shared.add(text(id));
   }
   if(["FunctionDefinition","ClassDefinition","LambdaExpression"].includes(n.name)){
    const name=node.getChild("VariableName");
    if(name&&n.name!=="LambdaExpression")inner.set(text(name),"");
    return false;
   }
   if(n.name.includes("Comprehension"))return false;
   if(n.name==="ImportStatement")imports(text(node),inner,true);
   if(n.name==="AssignStatement"||n.name==="UpdateStatement"){
    for(let c=node.firstChild;c&&c.name!=="AssignOp"&&c.name!=="UpdateOp";c=c.nextSibling)
     if(c.name==="VariableName")inner.set(text(c),"");
   }
   if(n.name==="VariableName"&&["as","for"].includes(node.prevSibling?.name??""))inner.set(text(node),"");
  });
  return shared;
 }
 function walk(node:SyntaxNode,scope:Scope,outerClass?:Scope){
  const s=text(node);
  if(node.name==="BinaryExpression"){
   const divisor=node.lastChild;
   const operator=divisor?.prevSibling;
   if(divisor?.name==="Number"&&operator&&["/","//","%"].includes(text(operator))&&Number(text(divisor))===0)
    report("zero-divisor",divisor.from,"Division or remainder by zero","Handle a zero denominator before the operation.");
  }
  if(node.name==="Body"){
   let terminated=false;
   for(let child=node.firstChild;child;child=child.nextSibling){
    if(child.name==="Comment"||child.name===";"||child.name===":")continue;
    if(terminated){
     report("unreachable-statement",child.from,"Earlier statement exits this block","Check indentation and move required work before the exit.");
     break;
    }
    terminated=["ReturnStatement","RaiseStatement","BreakStatement","ContinueStatement"].includes(child.name);
   }
  }
  const flag=(id:string,title:string,fix:string)=>report(id,node.from,title,fix);
  if(node.name==="ReturnStatement"&&node.lastChild?.name==="String"){
   const literal=text(node.lastChild);
   if(/^["']/.test(literal)&&placeholder.test(literal.slice(1,-1).trim()))
    flag("placeholder-return","Return value looks like a placeholder","Check the intended result and replace the marker if unfinished.");
  }
  if(node.name==="RaiseStatement"&&node.parent?.parent?.name==="FunctionDefinition"&&
     node.parent.parent.parent?.name!=="DecoratedStatement"&&
     /^raise\s+NotImplementedError(?:\s*\(\s*\))?$/.test(s)&&
     text(node.parent).slice(1).trim()===s)
   flag("incomplete-implementation","Function only raises NotImplementedError","Confirm this is an intentional abstract contract or implement the operation.");
  if(node.name==="ImportStatement"){imports(s,scope);return}
  if(node.name.includes("Comprehension")){
   const local=new Map(scope);
   for(let c=node.firstChild;c;c=c.nextSibling){
    if(c.name==="for"){
     for(let t=c.nextSibling;t&&t.name!=="in";t=t.nextSibling)
      if(t.name==="VariableName")local.set(text(t),"");
    }
   }
   for(let c=node.firstChild;c;c=c.nextSibling)walk(c,local);
   return;
  }
  if(node.name==="FunctionDefinition"||node.name==="ClassDefinition"||node.name==="LambdaExpression"){
   const name=node.getChild("VariableName");
   if(name&&node.name!=="LambdaExpression")scope.set(text(name),node.getChild("async")?"#async":"");
   const enclosing=outerClass??scope;
   const inner=new Map(enclosing);
   const body=node.getChild("Body")??node.lastChild;
   if(body&&node.name==="FunctionDefinition"){
    for(const key of reserveLocals(body,inner)){
     if(enclosing.has(key))inner.set(key,enclosing.get(key)!);
     else inner.delete(key);
    }
   }
   const params=node.getChild("ParamList");
   for(const param of params?.getChildren("VariableName")??[]){
    if(param.prevSibling?.name==="AssignOp")continue;
    const annotation=param.nextSibling;
    const hint=annotation?.name==="TypeDef"?text(annotation).slice(1).trim():"";
    const builtin=hint==="str"?"str":/^list(?:\[[\s\S]+\])?$/.test(hint)?"list":"";
    inner.set(text(param),builtin&&!scope.has(builtin)?"#"+builtin:"");
   }
   if(name&&body&&node.name==="FunctionDefinition"&&!node.getChild("async")&&
      node.parent?.name!=="DecoratedStatement"){
    const ret=body.getChild("ReturnStatement");
    if(ret&&body.firstChild?.nextSibling?.from===ret.from&&body.lastChild?.to===ret.to){
     const value=infer(ret.lastChild,inner);
     if(value==="#list"||value==="#str")scope.set(text(name),"#returns:"+value.slice(1));
    }
   }
   if(body)walk(body,inner,node.name==="ClassDefinition"?enclosing:undefined);
   return;
  }
  if(node.name==="Body"&&node.parent?.name==="TryStatement"&&node.prevSibling&&
    (node.prevSibling.name==="except"||text(node.prevSibling)==="Exception")&&/^:\s*pass\s*$/.test(s))
    flag("suppressed-error","Handler ignores failures","Catch a specific exception and recover or re-raise.");
  if(node.name==="AssignStatement"||node.name==="UpdateStatement"){
   for(let c=node.firstChild;c;c=c.nextSibling)walk(c,scope,outerClass);
   if(node.name==="UpdateStatement"){
    const target=node.firstChild;
    if(target?.name==="VariableName"){
     const name=text(target);
     const current=scope.get(name);
     const plus=target.nextSibling&&text(target.nextSibling)==="+=";
     if(!plus||(current!=="#list"&&current!=="#str")||infer(node.lastChild,scope)!==current)
      scope.set(name,"");
    }
    return;
   }
   // Infer all RHS values before changing bindings, including swaps.
   const groups:SyntaxNode[][]=[[]];
   for(let part=node.firstChild;part;part=part.nextSibling){
    if(part.name==="AssignOp")groups.push([]);
    else if(part.name!=="TypeDef"&&part.name!==",")groups[groups.length-1].push(part);
   }
   const rhs=groups.length>1?groups.pop()!:[];
   function elements(nodes:SyntaxNode[]){
    if(nodes.length!==1||!["TupleExpression","ArrayExpression"].includes(nodes[0].name))return nodes;
    const items:SyntaxNode[]=[];
    for(let item=nodes[0].firstChild;item;item=item.nextSibling){
     if(!["(",")","[","]",","].includes(item.name))items.push(item);
    }
    return items;
   }
   const pending=new Map<string,string>();
   for(const group of groups){
    const targets=elements(group);
    const values=targets===group&&targets.length===1?rhs:elements(rhs);
    targets.forEach((target,i)=>{
     if(target.name!=="VariableName")return;
     const value=targets.length===values.length?infer(values[i],scope):"";
     pending.set(text(target),value);
    });
   }
   for(const [name,value] of pending)scope.set(name,value);
   const binding=/^(\w+)\s*=\s*open\s*\(/.exec(s)?.[1];
   if(binding&&!scope.has("open")&&node.parent&&!text(node.parent).includes(binding+".close("))
    flag("resource-open","No local close for this file handle","Use with open(...) to close on exceptional paths.");
   return;
  }
  if(node.name==="CallExpression"&&node.firstChild){
   const callee=node.firstChild;
   const method=infer(callee,scope);
   const prop=method.slice(5);
   if(method.startsWith("#str.")&&methods.has(prop))
    flag("python-api","Python str has no "+prop+" method","Use "+methods.get(prop)+" and confirm the expected result for empty inputs.");
   if(method==="#list.push")flag("python-api","Lists do not expose push","Use append to add one item.");
   if(method==="#async"&&node.parent?.name==="ExpressionStatement")
    flag("unawaited-coroutine","Local coroutine is discarded","Await the coroutine inside an async function or schedule it under a managed event loop.");
   const args=node.getChild("ArgList");
   if(method==="os.system"&&args&&!/^\(\s*(['"])[^'"]*\1\s*\)$/.test(text(args)))
    flag("shell-command","Dynamic command reaches a shell","Prefer a fixed executable with separately validated arguments.");
   if(/^pickle\.loads?$/.test(method))flag("unsafe-deserialization","Pickle can execute input-defined behavior","Restrict to trusted artifacts or use a data-only format.");
   if(/^requests\.(?:get|put|post|delete|patch|head|options|request)$/.test(method)&&args?.getChildren("VariableName").some(a=>text(a)==="verify"&&a.nextSibling?.name==="AssignOp"&&a.nextSibling.nextSibling?.name==="Boolean"&&text(a.nextSibling.nextSibling)==="False"))
    flag("tls-disabled","TLS certificate checking disabled","Restore certificate validation or configure a trusted CA bundle.");
   if(method==="json.stringify")flag("python-api","Python json has no stringify method","Use json.dumps for a JSON string.");
   if(method==="json.parse")flag("python-api","Python json has no parse method","Use json.loads for a string.");
   const base=callee.firstChild;
   if(callee.name==="MemberExpression"&&base?.name==="VariableName"&&!scope.has(text(base))&&known.has(text(base)))
    notes.add("NOT CHECKED - unresolved Python binding "+text(base)+". Supply its import or declaration.");
  }
  for(let child=node.firstChild;child;child=child.nextSibling){
   if(child.name==="VariableName"&&(child.prevSibling?.name==="as"||child.prevSibling?.name==="for"))scope.set(text(child),"");
   if(child.name==="Body"){
    const branch=new Map(scope);
    walk(child,branch,outerClass);
    for(const [key,value] of branch)if(scope.get(key)!==value)scope.set(key,"");
   }else walk(child,scope,outerClass);
  }
 }
 const globals:Scope=new Map();
 walk(root,globals);
 modules.set(file,globals);
 return [...notes];
}
