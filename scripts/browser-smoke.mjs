import {chromium} from "playwright-core";
import {execFileSync,spawn} from "node:child_process";
import {mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import assert from "node:assert/strict";
const dir=join(process.env.LOCALAPPDATA||process.env.HOME,"SlopGuard_Evidence","ExcellenceQA-"+Date.now());
await mkdir(dir,{recursive:true});
console.log(dir);
const browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{channel:"chrome"});
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","31927"],{stdio:"inherit",env:{...process.env,OPENAI_API_KEY:""}});
try{
const p=await browser.newPage();
p.setDefaultTimeout(12000);
const label=name=>p.getByLabel(name,{exact:true}), btn=name=>p.getByRole("button",{name,exact:true}),click=name=>btn(name).click(), editor=label("Code to audit");
const audit=async(action=()=>click("Run Audit"))=>{
 const [res]=await Promise.all([p.waitForResponse(r=>r.url().endsWith("/api/audit"),{timeout:31000}),action()]);
 assert.equal(res.status(),200);await btn("Overview").waitFor();
};
const sample=async i=>{await label("Load example").selectOption(String(i));await audit()};
const shot=name=>p.screenshot({path:join(dir,name+".png"),fullPage:true});
try{
for(let i=0;i<80;i++){
 if(server.exitCode!==null)throw Error("Production server exited during startup");
 if(await fetch("http://127.0.0.1:31927").then(r=>r.ok).catch(()=>false))break;
 await new Promise(resolve=>setTimeout(resolve,500));
}
await p.goto("http://127.0.0.1:31927");
await editor.waitFor();
for(const theme of ["light","dark"]){
 await p.emulateMedia({colorScheme:theme});
 assert(await p.locator("h1").evaluate(el=>Number(getComputedStyle(el).color.match(/\d+/)?.[0])>180),"brand contrast");
}
await shot("home");
await p.locator("input[type=file]").setInputFiles({name:"invalid.zip",mimeType:"application/zip",buffer:Buffer.from("invalid")});
await p.getByRole("alert").filter({hasText:"ZIP rejected"}).waitFor();
const mixed=execFileSync("python",["-I","-c",`
import io, sys, zipfile
data = io.BytesIO()
with zipfile.ZipFile(data, "w") as z:
    z.writestr("package.json", '{"workspaces":["apps/*"]}')
    z.writestr("apps/site/package.json", '{"dependencies":{"example":"1.0.0"}}')
    z.writestr("apps/site/app/(shop)/[id]/page.tsx", "export default function Page(){return <main/>}")
    z.writestr("apps/site/content.mdx", "# Guide")
    z.writestr("apps/site/empty.ts", "")
    z.writestr("apps/site/binary.js", bytes([0, 1, 2]))
sys.stdout.buffer.write(data.getvalue())
`]);
await p.locator("input[type=file]").setInputFiles({name:"workspace.zip",mimeType:"application/zip",buffer:mixed});
await p.getByText("1 source files imported · 3 ZIP entries skipped").click();
await p.getByText("apps/site/content.mdx · MDX syntax is unsupported").waitFor();
await p.getByText("apps/site/binary.js · Binary content").waitFor();
await audit();
console.log("Mixed workspace ZIP passed in Chrome");
await sample(1);await sample(3);await sample(6);await sample(10);
await click("Verification");await p.getByText(/Missing context · .*policy/).waitFor();await shot("manual");
await click("Proposed Fixes");assert(await btn("Apply to Editor").isDisabled());
await editor.fill("export const invalid: number = 'text'");await audit();
await label("Audit results").getByText(/not assignable/).first().waitFor();
await click("Clear workspace");await click("Run Audit");
await p.getByText(/Enter code to audit/).waitFor();
await sample(5);await p.getByText("No matching findings").first().waitFor();
await sample(0);await shot("react");
await sample(2);await p.getByText(/Limited Python coverage · Lezer/).waitFor();
await click("Verification");await p.getByText(/Types UNSUPPORTED/).waitFor();
await p.route("**/api/audit",async route=>{
 await new Promise(resolve=>setTimeout(resolve,800));
 await route.abort().catch(()=>{});
},{times:1});
await click("Run Audit");await p.getByText(/Cancel audit/).click();
await p.getByText(/Cancel audit/).waitFor({state:"hidden"});
await p.locator("summary").filter({hasText:"History"}).click();
await click("Clear session");await p.getByText("History (0)").click();
await sample(7);
for(const [width,height] of [[320,568],[360,800],[412,915],[1024,768],[2560,1440],[390,844],[768,1024],[1920,1080],[1366,768],[1440,900]]){
 await p.setViewportSize({width,height});
 await shot(String(width));
 for(const menu of ["Dependencies","Benchmark","Project health"]){
  const summary=p.getByText(menu,{exact:true});
  await summary.click();
  const box=await summary.locator("..").locator("div").first().boundingBox();
  assert(box&&box.x>=0&&box.x+box.width<=width,"menu overflow "+width);
  await summary.click();
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
}
console.log("layouts passed");
await p.getByText("Score breakdown & coverage").click();await shot("score");
await p.getByText("Score breakdown & coverage").click();
await p.getByText("Benchmark",{exact:true}).click();await shot("benchmark");
await p.getByText("Benchmark",{exact:true}).click();
await click("Proposed Fixes");
const change=p.getByRole("checkbox").first();
await change.uncheck();await change.check();
await label("Proposed revision").fill("const broken = ;");
await audit(()=>click("Verify candidate"));
await click("Verification");await p.getByText(/Syntax FAILED/).waitFor();
await click("Proposed Fixes");
assert(await btn("Apply to Editor").isDisabled());
await shot("blocked");
await sample(7);
await click("Verification");await shot("verification");
await click("Compare");await shot("compare");
await click("Proposed Fixes");await p.getByText("I reviewed this revision").click();
const before=await editor.inputValue();
await audit(()=>click("Apply to Editor"));
await p.getByText("Re-audit complete").waitFor();
assert.notEqual(await editor.inputValue(),before);
await p.locator("summary").filter({hasText:"History"}).click();
await p.getByText(/resolved · .* new since prior/).first().waitFor();
await download("Export history");await shot("timeline");
await p.locator("summary").filter({hasText:"History"}).click();
await click("Undo apply");assert.equal(await editor.inputValue(),before);
await editor.fill("const changed = true;");await click("Restore original");assert.equal(await editor.inputValue(),before);
console.log("apply, undo and restore passed");
await label("Language").selectOption("typescript");
await editor.fill("export const value: any = 123;");
await audit(()=>editor.press("Control+Enter"));
await p.getByRole("navigation").getByText(/Findings/).click();
await label("Search findings").fill("no-such-finding");assert.equal(await p.getByText(/Line 1 ↗/).count(),0);
await click("Reset");await p.getByText(/Line 1 ↗/).first().click();
assert(await editor.evaluate(el=>el===document.activeElement));
async function download(name){
 const [d]=await Promise.all([p.waitForEvent("download"),click(name)]);
 await d.saveAs(join(dir,d.suggestedFilename()));
}
await download("Export Report (.md)");await click("Report");await download("Export JSON");
await p.pdf({path:join(dir,"print.pdf")});
await p.locator('input[type=file]').setInputFiles(["a.ts","b.ts"].map((name,i)=>({name,mimeType:"text/plain",buffer:Buffer.from("export const n = "+i+";")})));
await click("b.ts");await audit();await p.getByText("Dependencies",{exact:true}).click();await shot("dependencies");
await p.getByText("Dependencies",{exact:true}).click();
await label("Analysis mode").selectOption("ai");await click("Run Audit");await click("Switch to static");await audit();
// Two trusted sources, math.ts exports sum(number), use.ts calls sum(true).
const zip="UEsDBBQAAAAIANYAl13Bc7DhIgAAACAAAAAHAAAAbWF0aC50c0utKMgvKlFIzs8rLlEoLs211aiwyivNTUot0rS1q9A2BABQSwMEFAAAAAgA1gCXXYeSYlwlAAAAJAAAAAYAAAB1c2UudHPLzC3ILypRqC4uza1VSCvKz1VQ19PPTSzJULcGCmmUFJWmagIAUEsBAhQAFAAAAAgA1gCXXcFzsOEiAAAAIAAAAAcAAAAAAAAAAAAAAIABAAAAAG1hdGgudHNQSwECFAAUAAAACADWAJddh5JiXCUAAAAkAAAABgAAAAAAAAAAAAAAgAFHAAAAdXNlLnRzUEsFBgAAAAACAAIAaQAAAJAAAAAAAA==";
await p.locator("input[type=file]").setInputFiles({name:"project.zip",mimeType:"application/zip",buffer:Buffer.from(zip,"base64")});
await click("use.ts");await audit();await label("Audit results").getByText(/not assignable/).first().waitFor();await shot("project");
await p.getByText("Project health",{exact:true}).click();
await shot("health");await p.getByRole("button",{name:/Line 1 · .*not assignable/}).click();
await sample(5);await click("Test Suggestions");
assert.match(await label("Suggested tests").inputValue(),/expect|Regression/);
await label("Suggested tests").fill("// developer reviewed example");
await download("Download tests");
await p.context().grantPermissions(["clipboard-read","clipboard-write"]);
await click("Copy tests");assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),"// developer reviewed example");
await editor.fill("export function inc(n:number){return n+1}");await audit();await click("Test Suggestions");await shot("suggestions");
await editor.fill("import {lost} from './absent';lost()");await audit();await click("Verification");
await p.getByText(/Missing context · .*absent/).waitFor();
await editor.fill("const a:any=2; export function get(x:any){return x.length+a}");
await audit();await click("Verification");await p.getByText(/Attempt 2/).waitFor();await shot("retry");
let calls=0;
await p.route("**/api/audit",async route=>{
 const body=route.request().postDataJSON();
 if(body.mode==="static")return route.continue();
 calls++;
 assert.equal(body.retry,calls);
 await route.fulfill({status:429,json:{error:"Mock quota reached"}});
});
await label("Analysis mode").selectOption("ai");
await label("OpenAI API Key").fill("sk-"+"mock-only-123");
p.on("dialog",d=>d.accept());
for(let i=1;i<=3;i++){
 await click("Retry with AI");
 await p.getByRole("alert").filter({hasText:"Mock quota reached"}).waitFor();
 await click("Verification");
 await p.getByText("AI retry "+i+"/3 · Failed · 429").waitFor();
}
assert.equal(calls,3);assert(await btn("Retry with AI").isDisabled());
await label("OpenAI API Key").fill("");await click("Switch to static");
await sample(7);
await p.setViewportSize({width:390,height:844});
await click("Verification");await click("Compare");await click("Overview");
await p.setViewportSize({width:1440,height:900});
let capture=async()=>{};
let finish;
if(process.env.RECORD_DEMO){
 const recorder=await browser.newPage();
 await recorder.evaluate(()=>{
  const canvas=document.createElement("canvas");canvas.width=1440;canvas.height=900;
  const stream=canvas.captureStream(8),chunks=[];
  const media=new MediaRecorder(stream,{mimeType:"video/webm"});
  media.ondataavailable=e=>chunks.push(e.data);
  window.frame=async data=>{const img=new Image();img.src=data;await img.decode();canvas.getContext("2d").drawImage(img,0,0)};
  window.finish=()=>new Promise(resolve=>{
   media.onstop=()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks))};
   media.stop();
  });
  media.start();
 });
 capture=async()=>{
  const data=await p.screenshot({type:"jpeg"});
  await recorder.evaluate(src=>window.frame(src),"data:image/jpeg;base64,"+data.toString("base64"));
  await new Promise(resolve=>setTimeout(resolve,7050));
 };
 finish=async()=>{
 const url=await recorder.evaluate(()=>window.finish());
 await writeFile(join(dir,"controlled-review.webm"),Buffer.from(url.split(",")[1],"base64"));
 await recorder.close();
 };
}
const focus=async name=>label("Audit results").screenshot({path:join(dir,name+".png")});
await sample(8);await shot("label");await capture();
await click("Compare");await shot("label-diff");await capture();
await click("Proposed Fixes");
assert.match(await label("Proposed revision").inputValue(),/toUpperCase/);
await label("Proposed revision").fill('export function label(name: string) { return "FIXED"; }');
await audit(()=>click("Verify candidate"));
await click("Verification");await shot("behavior");await focus("behavior-panel");await capture();
await click("Proposed Fixes");assert(await btn("Apply to Editor").isDisabled());
assert.match(await editor.inputValue(),/toUppercase/);
await sample(7);await shot("clock");await capture();
await p.getByRole("navigation").getByText(/Findings/).click();await capture();
await click("Compare");await shot("clock-diff");await focus("change-panel");await capture();
await click("Verification");await shot("clock-check");await focus("checks-panel");await capture();
await sample(9);await capture();
await click("Proposed Fixes");
await label("Proposed revision").fill("export function price(units: string) { return Number(units) * 12; }");await capture();
await audit(()=>click("Verify candidate"));await click("Verification");
await p.getByText(/order.ts TS2345/).first().waitFor();await shot("caller");await focus("caller-panel");await capture();
await click("Proposed Fixes");assert(await btn("Apply to Editor").isDisabled());await capture();
await sample(7);await click("Proposed Fixes");
assert.match(await label("Proposed revision").inputValue(),/clearInterval/);
await p.getByText("I reviewed this revision").click();await capture();
await audit(()=>click("Apply to Editor"));
await p.getByText("Re-audit complete").waitFor();await shot("clock-after");await focus("after-panel");await capture();
await click("Overview");await capture();
await sample(9);await p.getByText("Project health",{exact:true}).click();await shot("orders");await capture();
await p.getByText("Project health",{exact:true}).click();
await click("Report");await download("Export JSON");await capture();
await sample(10);await click("Verification");await capture();
await click("Clear workspace");await label("Language").selectOption("typescript");
await editor.fill("export const normal = 'sample'.trim().toLowercase();");
await audit();await capture();
await p.getByText("Benchmark",{exact:true}).click();await shot("master");await capture();
await p.getByText("Benchmark",{exact:true}).click();
await click("Compare");await capture();
await click("Verification");await capture();
if(finish)await finish();
await editor.fill("import { join } from 'node:path'; export const file = join('src','main.ts')");
await audit();await p.getByText("No matching findings").first().waitFor();
await label("Language").selectOption("javascript");await editor.fill("export const sum=(a,b)=> a+b;");
await audit();await p.getByText("No matching findings").first().waitFor();
await p.getByText(/Remove secrets first/).first().waitFor();
console.log("browser suite passed");
}catch(e){console.log((await p.locator("body").innerText()).slice(0,850));await shot("failure");throw e}
}finally{server.kill();await browser.close()}
