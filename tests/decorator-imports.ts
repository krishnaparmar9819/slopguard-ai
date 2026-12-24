import assert from "node:assert/strict";
import {diagnose} from "../lib/analysis/compiler";

const imports = 'import { mark as Decorate, spare, keep } from "./decorators";';
function unused(body: string) {
  return diagnose({
    "decorators.ts": "export const mark = () => () => {}; export const spare = 1, keep = 2;",
    "view.ts": imports + "\nexport const kept = keep;\n" + body
  }, "view.ts").issues.filter(i => i.rule === "TS6133").map(i => i.title);
}
const decorated = unused("export class View { show(@Decorate() value: string) { return value } }");
assert(!decorated.some(m => m.includes("'Decorate'")));
assert(decorated.some(m => m.includes("'spare'")));
const shadowed = unused("export function wrap(Decorate: any) { class View { show(@Decorate() v: string) {return v} } return View }");
assert(shadowed.some(m => m.includes("'Decorate'")));
console.log("Decorator import, unused neighbor and shadowed binding passed");
