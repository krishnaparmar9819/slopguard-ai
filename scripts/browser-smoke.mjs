import {chromium} from "playwright-core";
import {spawn} from "node:child_process";
import {mkdir} from "node:fs/promises";
import {join} from "node:path";
import assert from "node:assert/strict";
const dir=join(process.env.LOCALAPPDATA||process.env.HOME,"SlopGuard_Evidence","Step06-"+Date.now());
await mkdir(dir,{recursive:true});
console.log(dir);
const browser=await chromium.launch({channel:"chrome"});
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","31927"],{stdio:"inherit",env:{...process.env,OPENAI_API_KEY:""}});
try{
const p=await browser.newPage();
p.setDefaultTimeout(6000);
const label=name=>p.getByLabel(name,{exact:true}), btn=name=>p.getByRole("button",{name,exact:true}),click=name=>btn(name).click(), editor=label("Code to audit");
const audit=async(action=()=>click("Run Audit"))=>{
 const [res]=await Promise.all([p.waitForResponse(r=>r.url().endsWith("/api/audit")),action()]);
 assert.equal(res.status(),200);await btn("Overview").waitFor();
};
const sample=async i=>{await label("Load example").selectOption(String(i));await audit()};
const shot=name=>p.screenshot({path:join(dir,name+".png"),fullPage:true});
try{
await new Promise(r=>setTimeout(r,2500));
await p.goto("http://127.0.0.1:31927");
await sample(4);
for(const [width,height] of [[390,844],[768,1024],[1920,1080],[1366,768],[1440,900]]){
 await p.setViewportSize({width,height});
 await shot(String(width));
 for(const menu of ["Dependencies","Benchmark"]){
  const summary=p.getByText(menu,{exact:true});
  await summary.click();
  const box=await summary.locator("..").locator("div").first().boundingBox();
  assert(box&&box.x>=0&&box.x+box.width<=width,"menu overflow "+width);
  await summary.click();
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+width);
}
console.log("layouts passed");
await click("Proposed Fixes");
const change=p.getByRole("checkbox").first();
await change.uncheck();await change.check();
await label("Proposed revision").fill("const broken = ;");
await audit(()=>click("Verify candidate"));
await click("Verification");await p.getByText(/Syntax FAILED/).waitFor();
await click("Proposed Fixes");
assert(await btn("Apply to Editor").isDisabled());
await shot("blocked");
await sample(4);
await click("Verification");await shot("verification");
await click("Compare");await shot("compare");
await click("Proposed Fixes");await p.getByText("I reviewed this revision").click();
const before=await editor.inputValue();
await audit(()=>click("Apply to Editor"));
await p.getByText("Re-audit complete").waitFor();
assert.notEqual(await editor.inputValue(),before);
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
console.log("browser suite passed");
}catch(e){console.log((await p.locator("body").innerText()).slice(0,850));await shot("failure");throw e}
}finally{server.kill();await browser.close()}
