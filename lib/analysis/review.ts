import ts from "typescript";
import type {SyntaxNode} from "@lezer/common";
type Report=(rule:string,at:number,title:string,fix:string)=>void;

export function inspectJS(unit:ts.SourceFile,checker:ts.TypeChecker,report:Report){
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
 function visit(n:ts.Node){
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
  if(ts.isForStatement(n)&&n.condition&&ts.isBinaryExpression(n.condition)&&n.condition.operatorToken.kind===ts.SyntaxKind.LessThanEqualsToken){
   const right=n.condition.right;
   if(ts.isPropertyAccessExpression(right)&&right.name.text==="length"&&n.statement.getText().includes(right.expression.getText()+"["+n.condition.left.getText()+"]"))
    report("loop-bound",n.condition.getStart(),"Inclusive bound can read past the last element","Use a strict upper bound or iterate over elements.");
  }
  if(ts.isCallExpression(n)){
   const target=n.expression,name=target.getText(),arg=n.arguments[0];
   const flag=(id:string,text:string,fix:string)=>report(id,n.getStart(),text,fix);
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
    if(member==="forEach"&&arg&&(ts.isArrowFunction(arg)||ts.isFunctionExpression(arg))&&arg.modifiers?.some(m=>m.kind===ts.SyntaxKind.AsyncKeyword))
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
 return {observations:[...observations],typo};
}

export function inspectPython(root:SyntaxNode,source:string,report:Report){
 const text=(node:SyntaxNode)=>source.slice(node.from,node.to);
 const modules=new Set<string>();
 const coroutines=new Set<string>();
 function walk(node:SyntaxNode,lists=new Set<string>()){
  if(node.name==="Body")lists=new Set<string>();
  const s=text(node);
  const flag=(id:string,title:string,fix:string)=>report(id,node.from,title,fix);
  if(node.name==="FunctionDefinition"&&node.getChild("async")&&node.getChild("VariableName")&&node.parent?.name==="Script")
   coroutines.add(text(node.getChild("VariableName")!));
  if(node.name==="ImportStatement"){
   const m=/^import\s+(\w+)\s*$/.exec(s);
   if(m)modules.add(m[1]);
  }
  if(node.name==="Body"&&node.parent?.name==="TryStatement"&&node.prevSibling&&
    (node.prevSibling.name==="except"||text(node.prevSibling)==="Exception")&&/^:\s*pass\s*$/.test(s))
    flag("suppressed-error","Handler ignores failures","Catch a specific exception and recover or re-raise.");
  if(node.name==="AssignStatement"){
   const target=node.firstChild;
   if(target?.name==="VariableName"){
    const name=text(target);
    if(node.parent?.name==='Script'){modules.delete(name);coroutines.delete(name);}
    if(node.getChild("ArrayExpression"))lists.add(name);else lists.delete(name);
   }
   const binding=/^(\w+)\s*=\s*open\s*\(/.exec(s)?.[1];
   if(binding&&node.parent&&!text(node.parent).includes(binding+".close("))
    flag("resource-open","No local close for this file handle","Use with open(...) to close on exceptional paths.");
  }
  if(node.name==="CallExpression"){
   const method=text(node.firstChild!);
   const [base,prop]=method.split(".");
   const shadowed=(name:string)=>{
    for(let p=node.parent;p;p=p.parent){
     if(p.name==="FunctionDefinition"){
      const params=p.getChild("ParamList");
      if(params?.getChildren("VariableName").some(x=>text(x)===name))return true;
     }
    }
    return false;
   };
   if(coroutines.has(method)&&node.parent?.name==="ExpressionStatement"&&!shadowed(method))
    flag("unawaited-coroutine","Local coroutine is discarded","Await the coroutine inside an async function or schedule it under a managed event loop.");
   if(modules.has(base)&&!shadowed(base)&&!lists.has(base)){
    if(method==="os.system"&&!/^os\.system\(\s*(['"])[^'"]*\1\s*\)$/.test(s))
      flag("shell-command","Dynamic command reaches a shell","Prefer a fixed executable with separately validated arguments.");
    if(/^pickle\.loads?$/.test(method))flag("unsafe-deserialization","Pickle can execute input-defined behavior","Restrict to trusted artifacts or use a data-only format.");
    if(base==="requests"&&/\bverify\s*=\s*False\b/.test(s))flag("tls-disabled","TLS certificate checking disabled","Restore certificate validation or configure a trusted CA bundle.");
    if(method==="json.stringify")flag("python-api","Python json has no stringify method","Use json.dumps for a JSON string.");
    if(method==="json.parse")flag("python-api","Python json has no parse method","Use json.loads for a string.");
   }
   if(prop==="push"&&lists.has(base)&&!shadowed(base))
     flag("python-api","Lists do not expose push","Use append to add one item.");
  }
  for(let child=node.firstChild;child;child=child.nextSibling)walk(child,lists);
 }
 walk(root);
}
