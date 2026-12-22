// Run after a production build with NEXT_PUBLIC_STATIC_ONLY=1.
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {once} from "node:events";
import {chromium} from "playwright-core";
const base="http://127.0.0.1:31928";
const server=spawn(process.execPath,["--max-old-space-size=320","node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","31928"],{
 stdio:"inherit",env:{...process.env,NEXT_PUBLIC_STATIC_ONLY:"1",OPENAI_API_KEY:""}
});
console.log("Demo process",server.pid);
let browser;
try{
 for(let i=0;i<60;i++){
  if(server.exitCode!==null)throw Error("Startup failed");
  if(await fetch(base).then(r=>r.ok).catch(()=>false))break;
  await new Promise(resolve=>setTimeout(resolve,500));
 }
 browser=await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{channel:"chrome"});
 const page=await browser.newPage();
 await page.goto(base);
 await page.getByText(/Public demo/).waitFor({timeout:8000});
 assert.equal(await page.locator('[aria-label="Analysis mode"] option').count(),1);
 assert.equal(await page.locator('input[type=password]').count(),0);
 await page.getByLabel("Load example").selectOption("4");
 await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Code to audit"]')?.value.includes("/api/tasks"),null,{timeout:5000});
 const response=page.waitForResponse(r=>r.url().endsWith("/api/audit"),{timeout:8000});
 await page.getByRole("button",{name:"Run Audit",exact:true}).click();
 const result=await response;
 assert.equal(result.status(),200,result.ok()?"":(await result.json()).error);
 await page.getByRole("button",{name:"Overview",exact:true}).waitFor();
 const post=(body,headers={})=>fetch(base+"/api/audit",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body)});
 const code="export const n:number=true";
 assert.equal((await post({code,mode:"ai"})).status,403);
 assert.equal((await post({code,apiKey:"mock-only"})).status,403);
 assert.equal((await post({code},{origin:"https://example.org"})).status,403);
 assert.equal((await post({code},{"Content-Type":"text/plain"})).status,415);
 assert.equal((await post({code:"x".repeat(20001)})).status,413);
 const files=Object.fromEntries(Array.from({length:6},(_,i)=>["file"+i+".ts","export const a=1;"]));
 const r=await post({code,file:"file0.ts",files});
 assert.equal(r.status,200);
 assert.equal(r.headers.get("cache-control"),"no-store");
 assert((await r.json()).issues.some(i=>i.rule==="TS2322"));
 let limited=false;
 for(let i=0;i<30;i++){
  const res=await post({code:"def square(n): return n*n",language:"python"});
  if(res.status===429){limited=true;break}
  assert.equal(res.status,200);
 }
 assert(limited);
 console.log("PASS keyless Chrome, six-file compiler, AI and credential denial, origin, media type, size, no-store and throttling");
}finally{
 if(server.exitCode===null){const done=once(server,"exit");server.kill();await done}
 await browser?.close();
}
