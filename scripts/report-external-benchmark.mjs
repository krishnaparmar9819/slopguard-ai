
import {readFile,writeFile,unlink} from "node:fs/promises";
const path="docs/external-benchmark-data.json";
const d=JSON.parse(await readFile(path,"utf8"));
const sources=JSON.parse(await readFile("docs/.external-source-review.json","utf8"));
const cases=[];
function label(id,repo,defect,anchor,explanation,predict){
 const r=d.results.find(r=>r.repo===repo),s=sources.find(s=>s.repo===repo);
 if(!r||!s||!s.code.includes(anchor))throw Error("Missing reviewed evidence "+id);
 const line=s.code.slice(0,s.code.indexOf(anchor)).split("\n").length;
 const matched=r.findings.filter(f=>predict(f,line));
 const predicted=matched.length>0;
 cases.push({id,repo,path:r.path,commit:r.commit,sha256:r.sha256,line,expectedDefect:defect,predictedDefect:predicted,outcome:defect?(predicted?"TP":"FN"):(predicted?"FP":"TN"),explanation,matchedFindings:matched.map(f=>({rule:f.rule,line:f.line,title:f.title})),sourceUrl:r.url+"#L"+line});
}
label("D01","digininja/DVWA",true,"cell1.innerHTML","Unescaped response field first_name is concatenated into an HTML attribute. Injection sink confirmed by source. Exploitability depends on server data control.",(f,n)=>f.rule==="dom-html"&&f.line===n);
label("D02","digininja/DVWA",true,"fetch('change_user_details.php'","The request chain has success handlers and no rejection handler; network or decoding failure leaves an unhandled rejection.",(f,n)=>f.rule==="unhandled-fetch"&&f.line===n);
label("D03","digininja/DVWA",true,"JSON.parse (this.responseText)","Server response decoding in the XHR callback has no exception boundary. Malformed JSON interrupts the callback.",(f,n)=>f.rule==="unsafe-json"&&f.line===n);
label("D04","OWASP/NodeGoat",true,"return res.redirect(req.query.url)","Request query directly selects the redirect destination without allowlisting. This is the training application's explicit insecure redirect.",(f,n)=>f.category==="Security"&&Math.abs(f.line-n)<=2);
label("D05","adeyosemanputra/pygoat",true,"parser.setFeature(feature_external_ges, True)","The public POST XML route enables external general entities before parsing request data. This is explicit XXE training code.",(f,n)=>f.category==="Security"&&Math.abs(f.line-n)<=5);
label("D06","adeyosemanputra/pygoat",true,'app.config["SECRET_KEY"]',"The application sets a predictable literal signing secret. Reviewed as insecure configuration in a deliberately vulnerable training app, not an exposed real credential.",(f,n)=>f.category==="Security"&&f.line===n);
label("C01","nestjs/nest",false,"  Res,","Res is used by @Res parameter decorators twice. An unused-import report is incorrect. Other integration-file behavior is outside this check.",(f,n)=>f.rule==="TS6133"&&f.line===n);
label("C02","appwrite/appwrite",false,"// Private mode or quota: keep the choice for this session only.","Storage write failure is deliberately tolerated after storedCache updates. notify still runs and the comment explains session-only fallback. Empty-catch warning is a contextual false positive.",(f,n)=>f.rule==="empty-catch"&&Math.abs(f.line-n)<=2);
label("C03","mui/material-ui",false,"const deepOrange =","Read-only color data and a valid export have no identified local defect. Long documentation lines are not defects.",f=>(f.points??0)>0);
label("C04","shadcn-ui/ui",false,"const ANIMATIONS =","Animation data is constrained by satisfies and indexed from its known IDs. No demonstrated local defect. Missing motion types remain unverified context.",f=>(f.points??0)>0);
label("C05","pallets/flask",false,"ResponseValue =","Reviewed annotation unions and TYPE_CHECKING imports. Broad typing is intentional for framework callbacks. No identified syntax or local control-flow defect; dependency/type correctness not proven.",f=>(f.points??0)>0);
label("C06","encode/httpx",false,"PrimitiveData =","Reviewed type definitions and abstract stream methods. NotImplementedError and unreachable yield intentionally make generator interfaces. No identified local defect; Python types remain unsupported.",f=>(f.points??0)>0);
const c={TP:0,FP:0,TN:0,FN:0};for(const x of cases)c[x.outcome]++;
const ratio=(a,b)=>b?a/b:null;
const precision=ratio(c.TP,c.TP+c.FP),recall=ratio(c.TP,c.TP+c.FN);
d.groundTruth={reviewer:"Codex internal source review",externalHumanValidation:"NOT RUN",labelTiming:"Retrospective source review after telemetry, without analyzer changes. Labels and matching predicates are explicit and auditable.",unit:"12 targeted source checks across 9 files, balanced 6 defect/risk checks and 6 clean/context controls. Multiple checks in the same file are correlated. Not exhaustive file-level truth.",selection:"Purposive internally reviewed subset, including visible security risks and clean controls. Not a random sample and not independent external adjudication.",metrics:{...c,precision,recall,f1:precision!==null&&recall!==null?ratio(2*precision*recall,precision+recall):null,falsePositiveRate:ratio(c.FP,c.FP+c.TN)},cases};
d.groundTruth.unit=d.groundTruth.unit.replace("9 files",new Set(cases.map(x=>x.repo)).size+" files");
for(const r of d.results)r.label=cases.filter(c=>c.repo===r.repo).map(c=>c.id);for(const r of d.results)if(!r.label.length)r.label=null;
d.methodology.selection="One source file per repository using default HEAD tree. Prefers 800-7000-byte src/lib candidates. Exclusion heuristics were imperfect and admitted integration, docs, test and build-tool files. At most eight candidates checked; 15-299 physical lines and <=20000 characters. No external code executed.";
d.methodology.labels="12 targeted checks reviewed directly from fetched source. Six defect/risk checks and six clean/context controls. Retrospective internal labels, not exhaustive ground truth for all files.";
d.summary.strictFixPassRate=ratio(d.summary.passed,d.summary.proposed);
d.environment={node:process.version,platform:process.platform,architecture:process.arch};
const pct=n=>n===null?"N/A":(100*n).toFixed(2)+"%";
const s=d.summary,m=d.groundTruth.metrics;
const table=["| Repository | File | Language | Lines | ms | Score | Grade | Findings | Rules | Strict fixes |","|---|---|---|---:|---:|---:|---|---:|---|---|",...d.results.map(r=>"| "+[r.repo,"["+r.path+"]("+r.url+")",r.language,r.lines,r.milliseconds,r.slopScore,r.craftGrade,r.findingsCount,r.rules.join(", ")||"None",r.fix.passed?"Passed":r.fix.proposed?r.fix.status:"No proposal"].join(" | ")+" |")].join("\n");
let md="**SlopGuard AI external source benchmark**\n\n"+
"Run began "+d.startedAt+" and completed "+d.completedAt+". Local Git revision "+d.revision+". The frozen analyzer includes pre-existing uncommitted changes from the previous fix-engine task. SHA-256 fingerprints identify the actual evaluated files. No analyzer was tuned during this evaluation.\n\n"+
"| Measurement | Actual result |\n|---|---:|\n"+
"| Target repositories | "+s.targets+" |\n| Fetched / skipped | "+s.fetched+" / "+s.skipped+" |\n| Recorded findings | "+s.totalFindings+" |\n| Median scan time | "+s.medianMs+" ms |\n| P95 scan time | "+s.p95Ms+" ms |\n| Strict accepted / proposed fixes | "+s.passed+" / "+s.proposed+" (N/A) |\n| Introduced findings | "+s.introduced+" |\n| Frozen analyzer hashes unchanged | "+d.analyzerUnchanged+" |\n\n"+
"Strict acceptance uses the existing PARTIALLY VERIFIED status with eligible-for-review decision and zero introduced findings. No candidate was proposed. The rate is undefined, and zero introduced findings provides no evidence about fix safety on this corpus. Static approval does not prove runtime behavior.\n\n"+
"**Labeled source review**\n\n"+d.groundTruth.unit+" "+d.groundTruth.selection+" "+d.groundTruth.labelTiming+" Metrics require a finding that matches the reviewed defect or false-positive location. Unrelated warnings do not turn a missed vulnerability into a true positive. The four broad clean controls use positive-point findings as their prediction. Missing-context diagnostics are not used to assert real defects. The two contextual false positives test the specific disputed finding. These heterogeneous, deliberately selected review units limit comparisons to other benchmarks.\n\n"+
"| TP | FP | TN | FN | Precision | Recall | F1 | False positive rate |\n|---:|---:|---:|---:|---:|---:|---:|---:|\n| "+[m.TP,m.FP,m.TN,m.FN,pct(m.precision),pct(m.recall),pct(m.f1),pct(m.falsePositiveRate)].join(" | ")+" |\n\n"+
"| Check | Repository | Line | Outcome | Source review rationale |\n|---|---|---:|---|---|\n"+cases.map(x=>"| "+[x.id,x.repo,x.line,x.outcome,x.explanation].join(" | ")+" |").join("\n")+"\n\n"+
"**Telemetry for all fetched files**\n\n"+table+"\n\n"+
"**Most frequent rules**\n\n| Rule | Findings |\n|---|---:|\n"+s.topRules.slice(0,12).map(([k,n])=>"| "+k+" | "+n+" |").join("\n")+"\n\n"+
"**Interpretation and limitations**\n\n"+
"DVWA has source-supported catches for unescaped HTML insertion and unhandled network/JSON failures. NodeGoat's direct redirect and PyGoat's XXE and predictable signing configuration were missed. NestJS decorator imports and Appwrite's intentional session fallback yielded contextual false positives. These are static observations in educational repositories and reviewed controls, without exploit execution.\n\n"+
"All 502 records are telemetry, not 502 proven bugs. TS2307 accounts for "+(s.topRules.find(([k])=>k==="TS2307")?.[1]??0)+" unresolved import diagnostics. Local compiler versions and isolated-file configuration differ from upstream projects. Facebook React includes Flow syntax analyzed as JavaScript, producing unsupported-language noise. JS files using browser globals, jQuery, annotations, framework decorators and unavailable package declarations need their original project context. Python has no full type verification. Repository categories do not guarantee the selected file uses that framework or contains a vulnerability.\n\n"+
"The deterministic selector admitted date-fns test.ts, Celery t/unit, FastAPI docs, NestJS integration, Lodash build tooling and Solid Query from the TanStack repository. Those samples were retained and disclosed. No all-production or language-balanced claim is made. The 12 review units are balanced by label, correlated and purposively selected after scanning, so these metrics cannot estimate overall real-world accuracy. Labels were internally authored, with no external human adjudication.\n\n"+
"Timings include analysis and any verification work, exclude network retrieval and use one sequential first-observed run per file in one process. No repeated sampling, machine isolation, CPU/memory profiling or full-project verification was performed. P95 is nearest-rank. File line counts include comments, blanks and a trailing empty line.\n\n"+
"**Reproduction and validation**\n\n"+
"Run node scripts/run-external-benchmark.mjs from the project root with installed trusted dependencies and public GitHub access. It resolves current default HEAD, so a future acquisition is a new sample if upstream moved. The JSON stores immutable raw URLs, Git object IDs, blob IDs, source SHA-256, full findings and label rationales for auditing the original run. GitHub redirects are followed. Requests time out after 30 seconds, retry transient/rate errors up to twice with bounded delays, and record other failures as skips. API exhaustion is recorded rather than waiting indefinitely.\n\n"+
"Imported repository code is never executed. No uploaded packages are installed. Temporary fetched source used for review is removed after report generation. Existing user changes are preserved. No Git push or deployment was performed.\n\n"+
"Validation commands and outcomes will be added after the production checks complete.\n";
await writeFile(path,JSON.stringify(d,null,2)+"\n");
await writeFile("docs/EXTERNAL_BENCHMARK_RESULTS.md",md);
await unlink("docs/.external-source-review.json");
console.log(JSON.stringify({summary:s,labels:m,reviewFiles:new Set(cases.map(x=>x.repo)).size},null,2));

