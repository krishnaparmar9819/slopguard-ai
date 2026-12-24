import {credentialPattern} from "../privacy";
import type { SyntaxNode } from "@lezer/common";
import { parser as javascript } from "@lezer/javascript";
import { parser as python } from "@lezer/python";
import type { AuditIssue, AuditResult, SupportedLanguage } from "@/types/audit";
import {rating,weights} from "./score";

type Rule = Omit<AuditIssue, "id" | "lineHint">;

const rules = {
  "dynamic-eval": {
    severity: "high", category: "Security",
    title: "eval executes text as code",
    explanation: "If outside input reaches eval, it can run with the application's privileges.",
    fixSuggestion: "Parse data with a format-specific parser or dispatch only explicitly allowed operations.",
  },
  "dynamic-function": {
    severity: "high", category: "Security",
    title: "The Function constructor compiles strings",
    explanation: "Building a function from text makes its behavior depend on the contents of that text.",
    fixSuggestion: "Replace new Function with a named function that accepts data as arguments.",
  },
  "react-html": {
    severity: "high", category: "Security",
    title: "dangerouslySetInnerHTML bypasses React escaping",
    explanation: "Markup passed through this prop can introduce executable content when its source is untrusted.",
    fixSuggestion: "Render text as JSX children or sanitize required rich HTML with an allowlist.",
  },
  "dom-html": {
    severity: "high", category: "Security",
    title: "innerHTML interprets input as markup",
    explanation: "Assigning an untrusted string to this DOM property can introduce active HTML.",
    fixSuggestion: "Use textContent for plain text or construct the required elements with DOM methods.",
  },
  "literal-secret": {
    severity: "high", category: "Security",
    title: "Possible hardcoded credential",
    explanation: "A credential-like literal can end up in source history, logs or a distributed client bundle.",
    fixSuggestion: "Move credentials to a server-side secret store and rotate any exposed key.",
  },
  "http-url": {
    severity: "medium", category: "Security",
    title: "Plain HTTP URL",
    explanation: "Traffic to this endpoint could be read or modified in transit.",
    fixSuggestion: "Use the service's HTTPS endpoint and verify it supports TLS.",
  },
  "sql-interpolation": {
    severity: "high", category: "Security",
    title: "SQL text includes dynamic values",
    explanation: "Interpolation or concatenation can let a value change the structure of a query.",
    fixSuggestion: "Identify the driver first. For PostgreSQL use WHERE id = $1 with [id]. For SQLite use WHERE id = ? with (id,). Never substitute table names as values.",
  },
  "effect-dependencies": {
    severity: "medium", category: "Performance",
    title: "useEffect has no dependency array",
    explanation: "The effect runs after every render. An unconditional state update can trigger a render loop.",
    fixSuggestion: "List all reactive dependencies and guard state updates that would retrigger the effect.",
  },
  "effect-cleanup": {
    severity: "medium", category: "Performance",
    title: "Effect starts work without visible cleanup",
    explanation: "A subscription, timer or request can outlive the render that started it.",
    fixSuggestion: "Return a cleanup function to unsubscribe, clear the timer or cancel the pending request.",
  },
  "fetch-policy": {
    severity: "medium", category: "Security",
    title: "Logging alone leaves request failures unresolved",
    explanation: "Logging can expose error details and does not handle HTTP failure responses.",
    fixSuggestion: "Check response.ok, propagate unexpected failures and keep error details out of public logs.",
  },
  "unhandled-fetch": {
    severity: "medium", category: "Error Handling",
    title: "fetch has no visible rejection handler",
    explanation: "A network failure can reject this promise after execution has moved on.",
    fixSuggestion: "Await fetch inside a try/catch or attach a rejection handler. Check response.ok before reading the body.",
  },
  "unsafe-json": {
    severity: "medium", category: "Error Handling",
    title: "JSON.parse is outside a try/catch",
    explanation: "Malformed JSON throws a SyntaxError that interrupts the current operation.",
    fixSuggestion: "Catch parse failures at the input boundary and validate the decoded value before using it.",
  },
  "mutable-default": {
    severity: "high", category: "Error Handling",
    title: "Mutable Python default argument",
    explanation: "Python creates a default list or dictionary once, so changes can leak into later calls.",
    fixSuggestion: "Default to None and create a new collection inside the function when the argument is None.",
  },
  "bare-except": {
    severity: "high", category: "Error Handling",
    title: "A bare except catches interrupts",
    explanation: "This handler also intercepts KeyboardInterrupt and SystemExit.",
    fixSuggestion: "Identify recoverable exceptions first. For a zero-argument operation, a typed boundary could take Callable[[], object] and return None. Do not infer its exception policy from a bare handler.",
  },
  "explicit-any": {
    severity: "medium", category: "Over-Engineering",
    title: "any disables static checks",
    explanation: "Unchecked property access or calls on this value may fail at runtime.",
    fixSuggestion: "Use a concrete type or narrow unknown with a type guard before accessing the value.",
  },
  "legacy-var": {
    severity: "low", category: "Over-Engineering",
    title: "var has function-wide scope",
    explanation: "A var declaration can escape its block and be read before initialization.",
    fixSuggestion: "Use const for stable bindings and let for values that change.",
  },
  "debug-log": {
    severity: "low", category: "Dead Code",
    title: "Review console.log output",
    explanation: "Unconditional debug logging adds noise and may disclose application data.",
    fixSuggestion: "Remove temporary logs or use a logger with redaction and configurable levels.",
  },
  "debug-print": {
    severity: "low", category: "Dead Code",
    title: "Review print output",
    explanation: "A debugging print can interfere with machine-readable output or expose internal state.",
    fixSuggestion: "Keep intentional CLI output and move diagnostics to a configured Python logger.",
  },
  "unfinished-comment": {
    severity: "low", category: "Dead Code",
    title: "Unfinished TODO comment",
    explanation: "A deferred task may describe missing behavior in this code path.",
    fixSuggestion: "Implement and test the missing behavior or move the task to a tracked issue.",
  },
  "empty-catch": {
    severity: "high", category: "Error Handling",
    title: "Empty catch hides failures",
    explanation: "Execution continues as if the operation succeeded, leaving callers unaware of the error.",
    fixSuggestion: "Handle expected failures explicitly and propagate unexpected errors with their original cause.",
  },
  "deep-nesting": {
    severity: "medium", category: "Over-Engineering",
    title: "Deeply nested control flow",
    explanation: "Several nested branches or callbacks make success and failure paths difficult to follow.",
    fixSuggestion: "Use early returns or extract the innermost operation into a named helper.",
  },
  "long-line": {
    severity: "low", category: "Over-Engineering",
    title: "Line exceeds 110 characters",
    explanation: "Wide lines make changes harder to compare in a split editor.",
    fixSuggestion: "Wrap prose manually. Preserve URLs, directives and other indivisible tokens.",
  },
} satisfies Record<string, Rule>;

type RuleId = keyof typeof rules;
type Edit = { from: number; to: number; replacement: string; label: string };

const scriptParser = javascript.configure({ dialect: "ts" });
const reactParser = javascript.configure({ dialect: "ts jsx" });
const functionNodes = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunction", "MethodDeclaration"]);
const nestedNodes = new Set([
  "IfStatement", "ForStatement", "WhileStatement", "ConditionalExpression",
]);

function children(node: SyntaxNode) {
  const nodes: SyntaxNode[] = [];
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (!child.name.endsWith("Comment")) nodes.push(child);
  }
  return nodes;
}

// A handler in a sibling statement or an enclosing callback cannot catch this parse.
function insideTry(node: SyntaxNode) {
  for (let child = node; child.parent; child = child.parent) {
    const parent = child.parent;
    if (functionNodes.has(parent.name)) return false;
    if (child.name === "Block" && parent.name === "TryStatement" && parent.getChild("CatchClause")) {
      return true;
    }
  }
  return false;
}

function handlesPromise(node: SyntaxNode, text: (node: SyntaxNode) => string) {
  for (let child = node; child.parent; child = child.parent) {
    const parent = child.parent;
    if (["AwaitExpression", "ReturnStatement", "ArrowFunction"].includes(parent.name)) return true;
    if (parent.name === "MemberExpression") {
      const method = parent.getChild("PropertyName");
      const args = parent.parent?.getChild("ArgList");
      if (method && args && text(method) === "catch" && children(args).length > 2) return true;
      if (method && args && text(method) === "then" && args.getChild(",")) return true;
    } else if (parent.name === "ArgList") {
      const callee = parent.parent?.firstChild;
      if (!callee || !/^Promise\.(all|allSettled|any|race)$/.test(text(callee))) return false;
    } else if (!["CallExpression", "ParenthesizedExpression", "ArrayExpression", "ConditionalExpression"].includes(parent.name)) {
      return false;
    }
  }
  return false;
}

function applyEdits(source: string, edits: Edit[], labels: Set<string>) {
  const pieces: string[] = [];
  let offset = 0;
  for (const edit of edits.sort((a, b) => a.from - b.from || Number(a.to > a.from) - Number(b.to > b.from) || b.to - a.to)) {
    if (edit.from < offset) continue;
    pieces.push(source.slice(offset, edit.from), edit.replacement);
    labels.add(edit.label);
    offset = edit.to;
  }
  return pieces.join("") + source.slice(offset);
}

export function parserFor(code: string, language?: SupportedLanguage) {
  if (language === "python" || (!language &&
    /^\s*(?:#(?!\!)|(?:async\s+)?def\s+|except\b|from\s+\S+\s+import\b|import\s+\w+\s*$|print\s*\(|(?:try|else)\s*:|\w+\s*=\s*f["'])/m.test(code))) {
    return python;
  }
  const jsx = language === "react" || /<[A-Za-z][\w.:-]*(?:\s+[\w:-]+=|\s*\/>)|<\//.test(code);
  return jsx ? reactParser : scriptParser;
}

// Break at syntax boundaries, never in the middle of a token or an escape sequence.
function wrapWideLines(code: string, parser: typeof python, labels: Set<string>) {
  const wide = code.split("\n").some((line) => line.length > 110);
  if (!wide) return code;
  const edits: Edit[] = [];
  const py = parser === python;
  const label = "wrapped long lines";
  const points: number[] = [];
  parser.parse(code).iterate({
    enter(ref) {
      const { name, from, to } = ref;
      if (name === "String" || (name === "TemplateString" && !ref.node.getChild("Interpolation")) || name.endsWith("Comment")) {
        const literal = code.slice(from, to);
        const start = code.lastIndexOf("\n", from - 1) + 1;
        const end = code.indexOf("\n", to);
        if ((end < 0 ? code.length : end) - start <= 110 || literal.length <= 85 || literal.includes("\n")) return false;
        const indent = code.slice(code.lastIndexOf("\n", from - 1) + 1, from).match(/^\s*/)?.[0] ?? "";
        const quote = literal[0];
        if (name !== "LineComment" && /^["'`]/.test(literal) && !literal.includes("\\") &&
            !literal.startsWith(quote.repeat(3)) && !["JSXAttribute", "ImportDeclaration", "Property"].includes(ref.node.parent?.name ?? "")) {
          const parts = literal.slice(1, -1).match(/.{1,72}/gu) ?? [];
          const inner = parts.map((part) => quote + part + quote).join((py ? "" : " +") + "\n" + indent + "  ");
          edits.push({ from, to, replacement: "(\n" + indent + "  " + inner + "\n" + indent + ")", label });
        } else if (/^(?:\/\/|#)/.test(literal) && !literal.startsWith("#!")) {
          const marker = py ? "# " : "// ";
          const chunks = literal.replace(/^(?:\/\/|#)\s*/, "").match(/.{1,76}(?:\s|$)|.{1,76}/gu) ?? [];
          edits.push({ from, to, replacement: marker + chunks.join("\n" + indent + marker), label });
        }
        return false;
      }
      if ((name === "," && (!py || ["ArgList", "ParamList", "ArrayExpression", "DictionaryExpression"].includes(ref.node.parent?.name ?? ""))) ||
          (!py && [";", "LogicOp", "Equals", "Arrow"].includes(name))) points.push(to);
    },
  });
  let start = 0;
  let index = 0;
  for (const line of code.split("\n")) {
    const end = start + line.length;
    while (index < points.length && points[index] <= start) index++;
    const indent = line.match(/^\s*/)?.[0] ?? "";
    let cursor = start;
    while (end - cursor > 110 - (cursor === start ? 0 : indent.length + 2) && points[index] < end) {
      const limit = cursor + 100 - indent.length;
      while (points[index + 1] <= limit) index++;
      cursor = points[index++];
      const padding = code[cursor - 1] === ";" ? indent : indent + "  ";
      edits.push({ from: cursor, to: cursor, replacement: "\n" + padding, label });
    }
    start = end + 1;
  }
  return applyEdits(code, edits, labels);
}

export function demoAudit(source: string, language?: SupportedLanguage, propose=true): AuditResult {
  const code = source.replace(/\r\n?/g, "\n");
  const parser = parserFor(code, language);
  const labels = new Set<string>();
  const initial = scanCode(code, parser, labels, language);
  if (!propose || !initial.issues.length) return { ...initial, refactoredCode: source };

  // Outer edits may subsume inner ones. Reparse the new source before editing it again.
  let output = initial.refactoredCode;
  for (let pass = 1; pass < 4 && output !== code; pass++) {
    const next = scanCode(output, parser, labels, language).refactoredCode;
    if (next === output) break;
    output = next;
  }
  if(initial.issues.every(i=>i.rule==='long-line'))output = wrapWideLines(output, parser, labels);
  if (output !== code && ![...labels].every(label => label.startsWith("changed var to "))) {
    const py = parser === python;
    const prefix = output.match(py
      ? /^(?:#![^\n]*\n)?(?:#[^\n]*coding[:=][^\n]*\n)?/
      : /^(?:#![^\n]*\n)?/)?.[0] ?? "";
    const summary = [...labels].sort((a, b) => Number(b.startsWith("disabled")) - Number(a.startsWith("disabled")))
      .slice(0, 2).join(", ");
    const header = (py ? "# " : "// ") + "SlopGuard: " + summary + (labels.size > 2 ? " and other fixes." : ".");
    output = prefix + header + "\n" + output.slice(prefix.length);
  }
  return { ...initial, refactoredCode: output === code ? source : source.includes("\r\n") ? output.replace(/\n/g, "\r\n") : output };
}

function scanCode(code: string, parser: typeof python, labels: Set<string>, language?: SupportedLanguage): AuditResult {
  const lines = code.split("\n");
  const isPython = parser === python;
  const tree = parser.parse(code);
  const text = (node: SyntaxNode) => code.slice(node.from, node.to);
  const edits: Edit[] = [];
  const findings = new Map<string, { rule: RuleId; line: number; column:number }>();
  const sqlAdvice=new Map<number,string>();
  const outputHints=new Map<number,string>();
  const starts: number[] = [];
  let offset = 0;
  for (const line of lines) {
    starts.push(offset);
    if (line.length > 110 && [...line].length > 110 && /^\s*(?:\/\/|# )/.test(line)) report("long-line", offset);
    offset += line.length + 1;
  }

  // Convert parser offsets to one-based lines, including leading blank lines.
  function lineAt(position: number) {
    let lo = 0;
    let hi = starts.length;
    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (starts[mid] <= position) lo = mid;
      else hi = mid;
    }
    return lo + 1;
  }

  function report(rule: RuleId, position: number) {
    const line = lineAt(position);
    const column=position-starts[line-1]+1;
    findings.set(rule+"-"+line+"-"+column,{rule,line,column});
  }

  function replace(node: SyntaxNode, replacement: string, label: string) {
    edits.push({ from: node.from, to: node.to, replacement, label });
  }

  // Look ahead for writes before choosing a declaration keyword.
  const writes = new Set<string>();
  const definitions = new Map<string, number>();
  const references = new Map<string, SyntaxNode[]>();
  const requests: SyntaxNode[] = [];
  const effectRequests = new Set<number>();
  const declarations: SyntaxNode[] = [];
  const logs = new Set<number>();
  const catches: SyntaxNode[] = [];

  function inspectLiteral(node: SyntaxNode) {
    const literal = text(node);
    const prefix = code.slice(Math.max(0, node.from - 200), node.from);
    const key = /([\w-]*(?:secret(?:[_-]?key)?|token|api[_-]?key|password|passwd|private[_-]?key))["']?\s*\]?\s*(?::\s*str(?:ing)?\s*)?[:=]\s*(?:process\.env\.\w+\s*(?:\|\||\?\?)\s*)?$/i.exec(prefix);
    if (credentialPattern.test(literal) ||
        (key && node.parent?.name!=="JSXAttribute" && /^["'`][^"'`]+["'`]$/.test(literal) && !node.getChild("Interpolation"))) {
      report("literal-secret", node.from);
      if(parser!==reactParser){
        const env = (key?.[1] ?? "API_KEY").replace(/([a-z])([A-Z])/g, "$1_$2").replace(/-/g, "_").toUpperCase();
        const value = isPython ? 'os.environ["' + env + '"]'
          : ['(() => {',
             '  const value = Reflect.get(globalThis, "process")?.env?.["' + env + '"];',
             '  if (typeof value !== "string" || !value) throw new Error("Missing server credential");',
             '  return value;',
             '})()'].join("\n");
        if (isPython) needsEnvironment = true;
        const fallback = node.parent?.name === "BinaryExpression" && /process\.env\.\w+\s*(?:\|\||\?\?)\s*$/.test(prefix);
        if (fallback && node.parent?.firstChild) replace(node.parent, text(node.parent.firstChild), "removed fallback secrets");
        else replace(node, node.parent?.name === "JSXAttribute" ? "{" + value + "}" : value, "removed credentials");
      }
    }
    for (const match of literal.matchAll(/\bhttp:\/\/[^\s"'`]+/gi)) {
      if(/^http:\/\/(?:localhost|127(?:\.\d+){3}|\[::1\])(?=[:/?#]|$)/i.test(match[0])||
        /^http:\/\/www\.w3\.org\/(?:2000\/svg|1999\/(?:xhtml|xlink)|XML\/1998\/namespace)$/i.test(match[0]))continue;
      const at = node.from + match.index;
      report("http-url", at);
      edits.push({ from: at, to: at + 4, replacement: "https", label: "upgraded HTTP URLs" });
    }
    const sql = /^(?:[fFrR]{0,2}["'\x60]+)\s*(?:SELECT\s+[\s\S]+?\s+FROM\s+[\w"\x60[]+|INSERT\s+INTO\s+\w+|UPDATE\s+\w+\s+SET\b|DELETE\s+FROM\s+\w+)/i.exec(literal);
    if (!sql || !(node.getChild("Interpolation") || node.getChild("FormatReplacement") ||
        (literal.startsWith("\x60") && /\$\{/.test(literal)) || /^\s*(?:\+|%|\.format\s*\()/.test(code.slice(node.to, node.to + 32)))) return;
    report("sql-interpolation", node.from + sql.index);

    // A standalone query has no driver contract. Only offer SQLite binding advice
    // for single, unambiguous value positions. Never replace a query with null.
    const args=node.parent;
    const callee=args?.parent?.firstChild;
    if(!isPython||args?.name!=="ArgList"||children(args).length!==3||!callee||
       !/^\w+\.execute$/.test(text(callee))||!/^f["']/.test(literal))return;
    const receiver=text(callee).split(".")[0];
    const prior=code.slice(0,callee.from);
    if(!/^import sqlite3\s*$/m.test(prior)||!new RegExp("^"+receiver+"\\s*=\\s*sqlite3\\.connect\\(","m").test(prior))return;
    const match=/^f(["'])(SELECT [\w*, ]+ FROM \w+ WHERE \w+\s*=\s*)\{([a-z_]\w*)\}\1$/i.exec(literal);
    if(match){
      sqlAdvice.set(node.from,text(callee)+"("+JSON.stringify(match[2]+"?")+", ("+match[3]+",))");
    }
  }

  function removeDebugCall(node: SyntaxNode, args: SyntaxNode) {
    const statement = node.parent;
    const sideEffects = children(args).some((arg) =>
      !["(", ")", ",", "VariableName", "String", "Number", "BooleanLiteral", "null", "MemberExpression"].includes(arg.name));
    if (sideEffects) {
      // Evaluate arguments once, in order, without sending them to the console.
      replace(node, "void [" + text(args).slice(1, -1) + "]", "removed debug logging");
      return;
    }
    if (statement?.name !== "ExpressionStatement") {
      replace(node, "undefined", "removed debug logging");
      return;
    }
    const start = starts[lineAt(statement.from) - 1];
    const end = starts[lineAt(statement.to)] ?? code.length;
    const standalone = !code.slice(start, statement.from).trim() && !code.slice(statement.to, end).trim();
    const parent = statement.parent;
    if (!["Script", "Block"].includes(parent?.name ?? "")) {
      replace(statement, "{}", "removed debug logging");
      return;
    }
    logs.add(statement.from);
    edits.push({
      from: standalone ? start : statement.from,
      to: standalone ? end : statement.to,
      replacement: "", label: "removed debug logging",
    });
  }

  const parseName = uniqueName("parseJsonSafely");
  let needsParser = false;
  let needsEnvironment = false;
  function uniqueName(base: string) {
    let name = base;
    let suffix = 1;
    while (code.includes(name)) name = base + suffix++;
    return name;
  }

  function fixEffect(node: SyntaxNode, args: SyntaxNode) {
    const params = children(args).filter((item) => !["(", ",", ")"].includes(item.name));
    const callback = params[0];
    const missing = params.length < 2 || text(params[1]) === "undefined";
    if (missing) report("effect-dependencies", node.from);
    if (!callback) return;

    const locals = new Set<string>();
    const uses = new Set<string>();
    const work: SyntaxNode[] = [];
    let cleanup = false;
    callback.cursor().iterate((ref) => {
      if (ref.name === "VariableDefinition") locals.add(text(ref.node));
      if (ref.name === "VariableName") uses.add(text(ref.node));
      if (ref.name !== "CallExpression" && ref.name !== "ReturnStatement") return;
      for (let p = ref.node.parent; p && p.from > callback.from; p = p.parent) {
        if (functionNodes.has(p.name)) return;
      }
      if (ref.name === "ReturnStatement") {
        if (ref.node.firstChild?.nextSibling) cleanup = true;
        return;
      }
      const target = ref.node.firstChild;
      if (target && /\b(fetch|setTimeout|setInterval|addEventListener|subscribe)$/.test(text(target))) work.push(ref.node);
    });
    if (missing) {
      const deps = [...uses].filter((key) => !locals.has(key) &&
        !/^(?:window|document|console|fetch|JSON|Math|setTimeout|setInterval|undefined|globalThis|React|set[A-Z]\w*)$/.test(key));
      const list = "[" + deps.join(", ") + "]";
      if (params[1]) replace(params[1], list, "added effect dependencies");
      else insert(callback.to, ", " + list, "added effect dependencies");
    }
    for(const call of work)if(call.firstChild&&/\bfetch$/.test(text(call.firstChild)))effectRequests.add(call.from);
    if (cleanup || !work.length) return;
    report("effect-cleanup", node.from);
    const block = callback.getChild("Block");
    const body = block ?? callback.lastChild;
    if (!body) return;
    const indent = indentAt(node.from) + "  ";
    const cleanups: string[] = [];
    const editsInBody: Edit[] = [];
    const controller = uniqueName("effectController");
    let abort = false;
    for (const [i, call] of work.entries()) {
      const callee = call.firstChild;
      const args = call.getChild("ArgList");
      if (!callee || !args) continue;
      const name = text(callee);
      const argList = children(args).filter((a) => !["(", ")", ","].includes(a.name));
      if (/^(?:(?:window|globalThis)\.)?fetch$/.test(name) && argList.length) {
        // Do not override a signal, discard a response consumer, or attach a
        // second handler to an existing promise chain.
        if(call.parent?.name!=="ExpressionStatement"&&(call.from!==body.from||call.to!==body.to))continue;
        const options=argList[1];
        if(argList.length>2||!["String","TemplateString"].includes(argList[0].name)||
          (options&&(options.name!=="ObjectExpression"||/signal|\.\.\.|\[/.test(text(options)))))continue;
        const request=text(call).slice(0,-1);
        const signal=controller+".signal";
        const withSignal=options
          ? code.slice(call.from,options.from)+"{ ...("+text(options)+"), signal: "+signal+" })"
          : request.replace(/,\s*$/,"")+", { signal: "+signal+" })";
        const response=uniqueName("effectResponse");
        const failure=uniqueName("requestFailure");
        editsInBody.push({from:call.from,to:call.to,replacement:[
          "void (async () => {",
          indent+"  try {",
          indent+"    const "+response+" = await "+withSignal+";",
          indent+"    if (!"+response+".ok) throw new Error('HTTP ' + "+response+".status);",
          indent+"  } catch ("+failure+") {",
          indent+"    if (!"+signal+".aborted) globalThis.reportError("+failure+");",
          indent+"  }",
          indent+"})();"
        ].join("\n"),label:"cancelled effect requests"});
        abort=true;
      } else if (/\bfetch$/.test(name)) {
        continue;
      } else if (name.endsWith("addEventListener")) {
        const listener = argList[1];
        if (!listener) continue;
        const stable = listener.name === "VariableName";
        const handle = stable ? text(listener) : uniqueName("effectListener" + i);
        if (!stable && call.parent?.name === "ExpressionStatement") {
          editsInBody.push({
            from: call.from, to: listener.to,
            replacement: "const " + handle + " = " + text(listener) + ";\n" + indent +
              code.slice(call.from, listener.from) + handle,
            label: "retained event listeners",
          });
        } else if (!stable) continue;
        const remove = name.replace(/addEventListener$/, "removeEventListener");
        cleanups.push(remove + code.slice(args.from, listener.from) + handle + code.slice(listener.to, args.to) + ";");
      } else {
        const assigned = call.parent?.name === "VariableDeclaration" && call.parent.getChild("VariableDefinition");
        const handle = assigned ? text(assigned) : uniqueName("effectHandle" + i);
        if (!assigned && (call.parent?.name === "ExpressionStatement" || call.from === body.from)) {
          editsInBody.push({ from: call.from, to: call.from, replacement: "const " + handle + " = ", label: "tracked handles" });
        } else if (!assigned) continue;
        cleanups.push(name.endsWith("subscribe") ? handle + ".unsubscribe();" :
          (name.endsWith("setInterval") ? "clearInterval(" : "clearTimeout(") + handle + ");");
      }
    }
    if (abort) cleanups.push(controller + ".abort();");
    if (!cleanups.length) return;
    const start = block ? body.from + 1 : body.from;
    const end = block ? body.to - 1 : body.to;
    let content = code.slice(start, end);
    for (const edit of editsInBody.sort((a, b) => b.from - a.from)) {
      content = content.slice(0, edit.from - start) + edit.replacement + content.slice(edit.to - start);
    }
    const lines = ["{"];
    if (abort) lines.push(indent + "const " + controller + " = new AbortController();");
    const cleanupName = uniqueName("cleanupEffect");
    lines.push(indent + content.trim(), indent + "function " + cleanupName + "() {");
    for (const cleanup of cleanups) lines.push(indent + "  " + cleanup);
    lines.push(indent + "}", indent + "return " + cleanupName + ";", indentAt(node.from) + "}");
    replace(body, lines.join("\n"), "added effect cleanup");
  }

  function insert(at: number, replacement: string, label: string) {
    edits.push({ from: at, to: at, replacement, label });
  }

  function indentAt(at: number) {
    return lines[lineAt(at) - 1].match(/^\s*/)?.[0] ?? "";
  }

  function inspectCall(node: SyntaxNode) {
    const callee = node.firstChild;
    const args = node.getChild("ArgList");
    if (!callee || !args || callee.to - callee.from > 80) return;
    const name = text(callee).replace(/\s/g, "");
    if (name === "eval" || name === "window.eval") report("dynamic-eval", node.from);
    if ((isPython && name === "print") || (!isPython && name === "console.log")) {
      report(name === "print" ? "debug-print" : "debug-log", node.from);
      if(!isPython)removeDebugCall(node, args);
      else {
        const values=children(args).filter(a=>!["(",")",","].includes(a.name));
        if(values.length===1){
          const value=values[0];
          const type=value.name==="Number"&&/^\d+$/.test(text(value))?"int":
            value.name==="String"&&/^["']/.test(text(value))?"str":undefined;
          if(type)outputHints.set(node.from,"Preserve intentional CLI output. If a typed output boundary is needed, consider def emit(value: "+type+") -> None: print(value). Confirm the output contract before editing.");
        }
      }
    }
    if (isPython) return;
    if (name === "JSON.parse" && !insideTry(node)) {
      report("unsafe-json", node.from);
      needsParser = true;
      replace(callee, parseName, "guarded JSON parsing");
    }
    if (/^(?:(?:window|globalThis)\.)?fetch$/.test(name)) {
      const chain=node.parent?.parent;
      if(chain?.name==="CallExpression"&&/^\.catch\(\s*console\.error\s*\)$/.test(code.slice(node.to,chain.to))){
        report("fetch-policy",node.from);
        proposeRequest(node,chain);
      }else if(!handlesPromise(node,text))requests.push(node);
    }
    if (name === "useEffect" || name === "React.useEffect") fixEffect(node, args);
  }

  function fixDefault(node: SyntaxNode) {
    const body = node.parent?.parent?.getChild("Body");
    const param = node.prevSibling?.prevSibling;
    const key = param?.name === "TypeDef" ? param.prevSibling : param;
    if (!body || key?.name !== "VariableName") return;
    const statements = children(body).filter((item) => item.name !== ":");
    const first = statements[0];
    if (!first) return;
    const name = text(key);
    const label = "isolated mutable defaults";
    // Infer only direct identity returns. Empty containers do not reveal element types.
    const params=node.parent;
    const dict=/^\{\s*\}$/.test(text(node));
    if(!params||(!dict&&!/^\[\s*\]$/.test(text(node)))||
       params.nextSibling?.name!=="Body"||statements.length!==1||
       text(first).trim()!=="return "+name||/\b(?:Optional|List|Dict|object)\b/.test(code))return;
    const func=params.parent;
    if(!func||func.parent?.name!=="Script"||children(tree.topNode).length!==1)return;
    const annotation=param?.name==="TypeDef"?/^:\s*list\[(str|int)\]$/.exec(text(param)):null;
    if(param?.name==="TypeDef"&&(dict||!annotation))return;
    const element=annotation?.[1]??"object";
    const collection=dict?"Dict[object, object]":"List["+element+"]";
    insert(func.from,"from typing import "+(dict?"Dict":"List")+", Optional\n\n",label);
    edits.push({from:key.to,to:node.to,replacement:": Optional["+collection+"] = None",label});
    insert(params.to," -> "+collection,label);
    const inline = lineAt(body.from) === lineAt(first.from);
    const indent = inline ? indentAt(body.from) + "    " : indentAt(first.from);
    const unit = indent.endsWith("\t") ? "\t" : "    ";
    const init = "if " + name + " is None:\n" + indent + unit + name + " = " + text(node);
    const at=first.from;
    if (inline) edits.push({from:body.from+1,to:at,replacement:"\n"+indent+init+"\n"+indent,label});
    else insert(starts[lineAt(at) - 1], indent + init + "\n", label);
  }

  function flatten(node: SyntaxNode) {
    if (node.name === "IfStatement") {
      const parts = children(node);
      const body = parts[2];
      if (parts.length !== 3 || !body) return;
      const nested = body.name === "IfStatement" ? [body] : children(body).filter((n) => !["{", "}", ":"].includes(n.name));
      if (nested.length !== 1 || nested[0].name !== "IfStatement") {
        // A terminal conditional can become a guard without skipping later statements.
        const scope = node.parent;
        if (!isPython && body.name === "Block" && scope?.name === "Block" &&
            scope.parent && functionNodes.has(scope.parent.name) && node.nextSibling?.name === "}") {
          const indent = indentAt(node.from);
          replace(node, "if (!" + text(parts[1]) + ") return;\n" + indent +
            text(body).slice(1, -1).trim(), "used early returns");
        }
        return;
      }
      const inner = children(nested[0]);
      if (inner.length !== 3) return;
      const outerTest = text(parts[1]);
      const innerTest = text(inner[1]);
      const result = isPython
        ? "if (" + outerTest + ") and (" + innerTest + ")" + text(inner[2])
        : "if (" + outerTest + " && " + innerTest + ") " + text(inner[2]);
      replace(node, result, "combined nested conditions");
    } else if (node.name === "ArrowFunction" && node.parent?.name === "ArgList") {
      // Move a nested callback into its immediate lexical scope so captured variables stay available.
      let parent = node.parent.parent;
      while (parent && !functionNodes.has(parent.name)) parent = parent.parent;
      const body = parent?.lastChild;
      const params = node.getChild("ParamList");
      const expr = node.lastChild;
      if (!body || !expr || !params || /\b(this|arguments|super)\b/.test(text(node))) return;
      const name = uniqueName("handleResult" + node.from);
      const args = text(params);
      const indent = indentAt(body.from) + "  ";
      const fn = (node.getChild("async") ? "async " : "") + "function " + name +
        (args.startsWith("(") ? args : "(" + args + ")") + " " +
        (expr.name === "Block" ? text(expr) : "{ return " + text(expr) + "; }");
      const label = "extracted nested callbacks";
      if (body.name === "Block") {
        insert(body.from + 1, "\n" + indent + fn + "\n" + indent, label);
        replace(node, name, label);
      } else {
        const value = code.slice(body.from, node.from) + name + code.slice(node.to, body.to);
        replace(body, "{\n" + indent + fn + "\n" + indent + "return " + value + ";\n" + indentAt(body.from) + "}", label);
      }
    }
  }

  function safeReactText(node: SyntaxNode) {
    const prop = node.parent;
    if (!prop || !["JSXAttribute", "Property"].includes(prop.name)) return;
    const value = prop.getChild("JSXEscape")?.getChild("ObjectExpression") ?? prop.getChild("ObjectExpression");
    const html = value?.getChildren("Property").find((item) => item.firstChild && text(item.firstChild) === "__html");
    const child = html?.lastChild ? text(html.lastChild) : "null";
    replace(prop, prop.name === "JSXAttribute" ? "children={" + child + "}" : "children: " + child,
      "used escaped React text");
  }

  let depth = 0;
  tree.iterate({
    enter(ref) {
      const { name, from } = ref;
      if (nestedNodes.has(name) && ++depth === 3) report("deep-nesting", from);
      const node = ref.node;
      if (depth === 3 && nestedNodes.has(name)) {
        for (let current: SyntaxNode | null = node; current; current = current.parent) {
          if (current.name === "IfStatement" || current === node) flatten(current);
        }
      }
      if (name.endsWith("Comment")) {
        for (const match of text(node).matchAll(/\bTODO\b/gi)) {
          report("unfinished-comment", from + match.index);
          const at = from + match.index;
          edits.push({ from: at, to: at + 4, replacement: "Review", label: "flagged unfinished work" });
        }
      } else if (["String", "TemplateString", "FormatString"].includes(name)) {
        inspectLiteral(node);
      } else if (name === "CallExpression") {
        inspectCall(node);
      } else if (isPython) {
        if (name === "except" && /^except\s*:/.test(code.slice(from, from + 40))) {
          report("bare-except", from);

        }
        if (["ArrayExpression", "DictionaryExpression"].includes(name) &&
            node.parent?.name === "ParamList" && node.prevSibling?.name === "AssignOp") {
          report("mutable-default", from);
          fixDefault(node);
        }
      } else if (name === "VariableDefinition") {
        const key = text(node);
        definitions.set(key, (definitions.get(key) ?? 0) + 1);
      } else if (name === "VariableName") {
        const key = text(node);
        const uses = references.get(key) ?? [];
        uses.push(node);
        references.set(key, uses);
      } else if (name === "NewExpression" && /^new\s+Function\s*\(/.test(text(node))) {
        report("dynamic-function", from);

      } else if (["JSXIdentifier", "PropertyDefinition"].includes(name) && text(node) === "dangerouslySetInnerHTML") {
        report("react-html", from);
        safeReactText(node);
      } else if (name === "AssignmentExpression" && node.firstChild) {
        const target = node.firstChild;
        if (target.name === "VariableName") writes.add(text(target));
        const property = target.getChild("PropertyName") ?? target;
        if (text(property) === "innerHTML") {
          report("dom-html", property.from);
          replace(property, "textContent", "rendered plain text");
        }
      } else if (name === "PostfixExpression" || (name === "UnaryExpression" && /^(?:\+\+|--)/.test(text(node)))) {
        const binding = node.getChild("VariableName");
        if (binding) writes.add(text(binding));
      } else if (name === "var") {
        report("legacy-var", from);
        if (node.parent) declarations.push(node.parent);
      } else if (name === "TypeName" && text(node) === "any") {
        report("explicit-any", from);
        const annotation = node.parent;
        if (annotation?.name === "TypeAnnotation" && annotation.parent?.name === "VariableDeclaration" &&
            annotation.nextSibling?.name === "Equals" && /^:\s*any$/.test(text(annotation))) {
          replace(annotation, "", "inferred local types");
        } else {
          replace(node, "unknown", "replaced any with unknown");
        }
      } else if (name === "CatchClause") {
        // Lezer recovers typed catch parameters as error nodes.
        const param = node.getChild("VariableDefinition");
        const end = node.getChild(")");
        if (param && end) {
          const annotation = code.slice(param.to, end.from);
          if (/^\s*:\s*any\s*$/.test(annotation)) {
            const at = param.to + annotation.indexOf("any");
            report("explicit-any", at);
            edits.push({ from: at, to: at + 3, replacement: "unknown", label: "replaced any with unknown" });
          }
        }
        catches.push(node);
      }
    },
    leave(ref) {
      if (nestedNodes.has(ref.name)) depth--;
    },
  });

  if (needsEnvironment && !/^import os\s*$/m.test(code)) {
    const statements = children(tree.topNode);
    const first = statements.find((node, i) =>
      !(i === 0 && node.firstChild?.name === "String") && !text(node).startsWith("from __future__ import"));
    insert(first?.from ?? 0, "import os\n", "loaded credentials from the environment");
  }

  if (needsParser) {
    const typed = language === "typescript" || language === "react" || /:\s*(?:any|string|unknown)\b/.test(code);
    const signature = typed ? "value: unknown, reviver?: Parameters<typeof JSON.parse>[1]" : "value, reviver";
    insert(code.length, [
      "", "", "function " + parseName + "(" + signature + ") {",
      '  if (typeof value !== "string") throw new TypeError("Expected JSON text");',
      "  try {",
      "    return JSON.parse(value, reviver);",
      "  } catch (cause) {",
      '    throw new SyntaxError("Invalid JSON", { cause });',
      "  }",
      "}",
    ].join("\n"), "guarded JSON parsing");
  }

  for (const request of requests) {
    const declaration = request.parent;
    const binding = declaration?.name === "VariableDeclaration" && request.prevSibling?.name === "Equals"
      ? declaration.getChild("VariableDefinition") : null;
    if (binding && definitions.get(text(binding)) === 1) {
      const uses = references.get(text(binding)) ?? [];
      if (uses.some((use) => use.from >= request.to && handlesPromise(use, text))) continue;
    }
    report("unhandled-fetch", request.from);
    const member=request.parent;
    const next=member?.parent;
    const transform=member?.name==="MemberExpression"&&member.lastChild&&text(member.lastChild)==="then"&&next?.name==="CallExpression";
    proposeRequest(request,transform?next:request,!!transform);
  }

  function proposeRequest(request:SyntaxNode,chain:SyntaxNode,transform=false){
    if(effectRequests.has(request.from)||chain.parent?.name!=="ExpressionStatement")return;
    const statement=chain.parent;
    const scope=statement.parent;
    // Never serialize unrelated operations or change a sync function's return type.
    const standalone=scope?.name==="Script"&&children(tree.topNode).length===1;
    const asyncTail=scope?.name==="Block"&&scope.parent?.name==="FunctionDeclaration"&&
      scope.parent.getChild("async")&&scope.lastChild?.prevSibling?.from===statement.from;
    if(!standalone&&!asyncTail)return;
    // A local binding can implement a different request or exception contract.
    if(definitions.has("fetch")||definitions.has("Error"))return;
    const response=uniqueName("response");
    const guard="if (!"+response+".ok) throw new Error('HTTP ' + "+response+".status);";
    const lines=standalone?["export {};"]:[];
    if(transform){
      // Keep the original chain and let the caller observe handler failures.
      lines.push("await "+text(request)+".then("+response+" => {",
        "  "+guard,"  return "+response+";","})"+code.slice(request.to,chain.to)+";");
    }else{
      lines.push("const "+response+" = await "+text(request)+";",guard);
    }
    replace(statement,lines.join("\n"+indentAt(statement.from)),
      standalone?"checked HTTP status and propagated failures in an ES module":"propagated request failures to the async caller");
  }

  const repeated = new Map<string, SyntaxNode[]>();
  for (const declaration of declarations) {
    const bindings = declaration.getChildren("VariableDefinition");
    if (bindings.length === 1 && declaration.name === "VariableDeclaration") {
      const name = text(bindings[0]);
      const group = repeated.get(name) ?? [];
      group.push(declaration);
      repeated.set(name, group);
    }
  }

  for (const declaration of declarations) {
    const keyword = declaration.getChild("var");
    const bindings = declaration.getChildren("VariableDefinition");
    const loop = ["ForOfSpec", "ForInSpec"].includes(declaration.name);
    if (!keyword || (!loop &&
        !["Script", "Block", "ForSpec", "ExportDeclaration"].includes(declaration.parent?.name ?? ""))) continue;
    // Keep var when block scoping would hide a binding or make redeclaration illegal.
    const scope = declaration.parent;
    // A loop header can change the identity of captured bindings. For a
    // block-local declaration require a fresh initializer on every entry
    // and account for every occurrence, including shorthand and JSX uses.
    if (loop || scope?.name === "ForSpec") continue;
    if (scope?.name === "Block" && (!scope.parent || !functionNodes.has(scope.parent.name))) {
      const binding = bindings[0];
      if (bindings.length !== 1 || !declaration.getChild("Equals") ||
          declaration.getChild(",") || definitions.get(text(binding)) !== 1 ||
          /\beval\b|\\u|\bwith\s*\(/.test(code)) continue;
      const id = text(binding);
      const uses = references.get(id) ?? [];
      if (!/^[A-Za-z_]\w*$/.test(id) || !uses.length ||
          code.split(id).length !== uses.length + 2) continue;
      if (uses.some(use => {
        if (use.from < declaration.to || use.to > scope.to) return true;
        for (let p = use.parent; p && p.from > scope.from; p = p.parent) {
          if (functionNodes.has(p.name) || /^Class/.test(p.name)) return true;
        }
        return false;
      })) continue;
    }
    if(bindings.some(binding=>references.get(text(binding))?.some(use=>
      use.from>=binding.from&&use.to<=declaration.to)))continue;
    const group = bindings.length === 1 && repeated.get(text(bindings[0]));
    if (scope && group && group.length > 1 && group.length === definitions.get(text(bindings[0])) &&
        group.every((d) => d.parent?.from === scope.from && d.parent?.to === scope.to &&
          d.getChild("Equals") && !d.getChild("TypeAnnotation") && !d.getChild(","))) {
      if (group[0].from === declaration.from) replace(keyword, "let", "merged repeated declarations");
      else replace(keyword, "", "merged repeated declarations");
      continue;
    }
    if (!scope || bindings.some((binding) => {
      const key = text(binding);
      return definitions.get(key) !== 1 || references.get(key)?.some((use) =>
        use.from < binding.from || use.to > scope.to);
    })) continue;
    const mutable = (!loop && declaration.getChildren("Equals").length < bindings.length) ||
      bindings.some((binding) => writes.has(text(binding)));
    const replacement = mutable ? "let" : "const";
    replace(keyword, replacement, "changed var to " + replacement);
  }

  for (const clause of catches) {
    const block = clause.getChild("Block");
    if (!block || block.lastChild?.name !== "}") continue;
    const body = children(block).filter((item) => !["{", "}", ";"].includes(item.name));
    if (!body.length && /(?:\/\/|\/\*)\s*(?:intentional|ignore|optional|private mode|best effort|fallback)\b/i.test(text(block))) continue;
    if (!body.length) report("empty-catch", clause.from);
    if (body.some((item) => !logs.has(item.from))) continue;

    const binding = clause.getChild("VariableDefinition");
    if (!binding && clause.getChild("(")) continue;
    const error = binding ? text(binding) : "error";
    if (!binding) edits.push({
      from: clause.from + 5, to: clause.from + 5, replacement: " (error)", label: "propagated caught errors",
    });
    const indent = lines[lineAt(clause.from) - 1].match(/^\s*/)?.[0] ?? "";
    const recovery = [
      "{",
      indent + "  if (" + error + " instanceof Error) throw " + error + ";",
      indent + '  throw new Error("Operation failed", { cause: ' + error + " });",
      indent + "}",
    ].join("\n");
    replace(block, recovery, "propagated caught errors");
  }

  const issues: AuditIssue[] = [];
  for (const [id, { rule, line, column }] of findings) {
    const issue = {...rules[rule]};
    const position=starts[line-1]+column-1;
    const bound=sqlAdvice.get(position);
    const output=outputHints.get(position);
    if(rule==="debug-print"&&output)issue.fixSuggestion=output;
    if(rule==="sql-interpolation"&&bound)issue.fixSuggestion="Confirm the SQLite connection and value type, then bind the parameter: "+bound;
    issues.push({ ...issue, rule, line, column, id, lineHint: "Line " + line });
  }
  issues.sort((a, b) => weights[b.severity] - weights[a.severity] ||
    Number(a.lineHint.slice(5)) - Number(b.lineHint.slice(5)));

  return {
    isDemoResult: true,
    ...rating(issues,parser===python),
    verdictTitle: issues[0]?.title ?? "No common warning signs detected",
    summary: issues.length
      ? "Demo scan found " + issues.length + (issues.length === 1 ? " issue" : " issues") +
        " across " + lines.length + " lines. Review the suggested changes before applying them."
      : "No demo rules matched. This scan cannot verify correctness, dependencies or runtime behavior.",
    refactoredCode: applyEdits(code, edits, labels),
  };
}
