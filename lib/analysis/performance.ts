import ts from "typescript";

function loopBody(node: ts.Node) {
  for (let child = node; child.parent; child = child.parent) {
    const parent = child.parent;
    if (ts.isFunctionLike(parent)) break;
    if ((ts.isForOfStatement(parent) || ts.isForStatement(parent)) && parent.statement === child)
      return parent;
  }
}

export function performanceChecks(checker: ts.TypeChecker,
  report: (rule:string, offset:number, title:string, suggestion:string)=>void) {
  const writes = new Map<ts.Symbol, ts.CallExpression>();
  const escaped = new Set<ts.Symbol>();
  const declaration = (id: ts.Node) => checker.getSymbolAtLocation(id)?.valueDeclaration;
  const builtin = (call: ts.CallExpression | ts.NewExpression) =>
    checker.getResolvedSignature(call)?.declaration?.getSourceFile().hasNoDefaultLib;

  function cacheUse(id: ts.Identifier) {
    if (!/cache|memo/i.test(id.text)) return;
    const symbol = checker.getSymbolAtLocation(id);
    const d = symbol?.valueDeclaration;
    if (!symbol || !d || !ts.isVariableDeclaration(d) || d.name === id ||
        !ts.isVariableDeclarationList(d.parent) || !(d.parent.flags & ts.NodeFlags.Const) ||
        !ts.isVariableStatement(d.parent.parent) || !ts.isSourceFile(d.parent.parent.parent) ||
        d.parent.parent.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword) ||
        !d.initializer || !ts.isNewExpression(d.initializer) ||
        !ts.isIdentifier(d.initializer.expression) || d.initializer.expression.text !== "Map" ||
        !builtin(d.initializer)) return;
    const member = id.parent;
    if (ts.isPropertyAccessExpression(member) && member.expression === id) {
      if (["has","get"].includes(member.name.text)) return;
      const call = member.parent;
      if (member.name.text === "set" && ts.isCallExpression(call) && call.expression === member &&
          ts.isExpressionStatement(call.parent)) {
        const key = call.arguments[0];
        const param = key && ts.isIdentifier(key) && declaration(key);
        if (param && ts.isParameter(param) &&
            (checker.getTypeAtLocation(key).flags & (ts.TypeFlags.String | ts.TypeFlags.Number)))
          writes.set(symbol,call);
        return;
      }
    }
    // Eviction, size checks or outside ownership make the lifetime uncertain.
    escaped.add(symbol);
  }

  function observe(n: ts.Node) {
    if (ts.isIdentifier(n)) cacheUse(n);
    if (!ts.isCallExpression(n)) return;
    const fn = n.expression;
    if (ts.isExpressionStatement(n.parent) &&
        (ts.isIdentifier(fn) ? fn.text === "setInterval" :
          ts.isPropertyAccessExpression(fn) && fn.name.text === "setInterval" &&
          ts.isIdentifier(fn.expression) && ["window","globalThis"].includes(fn.expression.text)) &&
        ts.findAncestor(n,ts.isFunctionLike) && builtin(n))
      report("lost-interval",n.getStart(),"Repeated calls can create intervals without cleanup",
        "Keep the timer handle and clear it when the owner stops.");
    if (!ts.isPropertyAccessExpression(fn)) return;
    const obj = fn.expression;
    const method = fn.name.text;
    if (["trim","toUpperCase","toLowerCase"].includes(method) && !n.arguments.length &&
        ts.isCallExpression(obj) && !obj.arguments.length && ts.isPropertyAccessExpression(obj.expression) &&
        obj.expression.name.text === method && checker.getTypeAtLocation(obj.expression.expression).flags & ts.TypeFlags.StringLike)
      report("redundant-string",fn.name.getStart(),"Repeated string normalization","Keep one normalization call.");
    if (method === "test" && ts.isNewExpression(obj) && ts.isIdentifier(obj.expression) &&
        obj.expression.text === "RegExp" && loopBody(n) && builtin(obj)) {
      const args = obj.arguments ?? [];
      if (args.length && args.length <= 2 && ts.isStringLiteral(args[0]) &&
          (!args[1] || (ts.isStringLiteral(args[1]) && !/[gy]/.test(args[1].text))))
        report("loop-allocation",obj.getStart(),"Same regular expression constructed per iteration",
          "Reuse one non-stateful expression outside the loop.");
    }
    if (method !== "includes" || !ts.isIdentifier(obj) || n.arguments.length !== 1) return;
    const loop = loopBody(n);
    const array = declaration(obj);
    if (!loop?.initializer || !ts.isVariableDeclarationList(loop.initializer) ||
        !array || !ts.isParameter(array) || !checker.isArrayType(checker.getTypeAtLocation(obj))) return;
    const binding = loop.initializer.declarations[0];
    const arg = n.arguments[0];
    const index = ts.isElementAccessExpression(arg) ? arg.argumentExpression : arg;
    if (!binding || !ts.isIdentifier(index) || declaration(index) !== binding ||
        (ts.isForOfStatement(loop) && declaration(loop.expression) === array)) return;
    report("linear-membership",n.getStart(),"Repeated array searches can multiply loop cost",
      "For large stable inputs, build a Set once and use has inside the loop.");
  }
  function finish() {
    for (const [symbol,call] of writes) if (!escaped.has(symbol))
      report("cache-growth",call.getStart(),"Module cache may retain every distinct input key",
        "Check key cardinality and define a size bound or eviction policy.");
  }
  return {observe,finish};
}
