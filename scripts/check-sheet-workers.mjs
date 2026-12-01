/** Production Chrome, real browser workers and real applied planning demand.
 * DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-sheet-workers.mjs
 * Start the opt-in production build on 127.0.0.1:4321 first. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.DRAFTELM_PLAYWRIGHT_MODULE||'@playwright/test');
const out=process.env.DRAFTELM_WORKER_EVIDENCE||'/private/tmp/draftelm-5n1a1/browser';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={buildId:(await fs.readFile('.next/BUILD_ID','utf8')).trim(),browser:browser.version(),checks:[],runs:[],errors:[],consoleErrors:[],networkErrors:[],captures:[]};
const pass=message=>{report.checks.push(message);console.log('PASS '+message);};
try{
for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
 const context=await browser.newContext({viewport});
 await context.addInitScript(()=>{
  window.__workerCounts={created:0,terminated:0,active:0,maxActive:0};
  const NativeWorker=window.Worker;
  window.Worker=class extends NativeWorker {
   stopped=false;
   constructor(...args){if(window.__failNextWorker){window.__failNextWorker=false;throw Error('Injected unavailable worker');}super(...args);const c=window.__workerCounts;c.created++;c.active++;c.maxActive=Math.max(c.maxActive,c.active);}
   terminate(){if(!this.stopped){this.stopped=true;window.__workerCounts.terminated++;window.__workerCounts.active--;}return super.terminate();}
   postMessage(message,...rest){if(window.__corruptNextResult&&message.type==='verify'){window.__corruptNextResult=false;message.output.result.sheets[0].placements[0].width=1;}if(window.__malformNextRequest&&message.type==='prepare-solve'){window.__malformNextRequest=false;message={...message,protocol:999};}return super.postMessage(message,...rest);}
  };
 });
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});page.on('requestfailed',r=>report.networkErrors.push({url:r.url(),error:r.failure()?.errorText}));
 await page.goto('http://127.0.0.1:4321/internal/beam-saw-verification',{waitUntil:'networkidle'});await page.waitForFunction(()=>!!window.__beamSawHarness);
 async function prepare(count){await page.evaluate(n=>window.__beamSawHarness.prepare(n),count);}
 async function begin(){await page.evaluate(()=>{window.__jobDone=false;window.__jobError=null;window.__beamSawHarness.start().then(()=>{window.__jobDone=true;},e=>{window.__jobDone=true;window.__jobError=e.code||String(e);});});}
 async function done(){await page.waitForFunction(()=>window.__jobDone,undefined,{timeout:120000});return page.evaluate(()=>({error:window.__jobError,evidence:window.__beamSawHarness.evidence,workers:window.__workerCounts}));}
 await prepare(viewport.width===1440?29:11);const preparationEvidence=await page.evaluate(()=>window.__beamSawHarness.evidence);await begin();
 // Actual user input and browser heartbeat while manufacturing preparation and
 // optimisation execute, not a synthetic delay representing a job.
 await page.getByLabel('Responsiveness interaction').fill('real interaction during optimisation');
 const successful=await done();assert.equal(successful.error,null);assert(successful.evidence.events.some(e=>e.stage==='strategy'));assert(successful.evidence.events.some(e=>e.stage==='validation'));assert(successful.evidence.events.some(e=>e.stage==='acceptance'));assert(successful.evidence.gaps.length>10);assert.equal(successful.workers.active,0);assert.equal(successful.workers.maxActive,1);
 assert.equal(successful.evidence.summary.productionEligible,false);assert.equal(successful.evidence.summary.manufacturingReady,false);
 const cdp=await context.newCDPSession(page);successful.mainThreadHeap=await cdp.send('Runtime.getHeapUsage');successful.viewport=viewport;successful.preparationEvidence=preparationEvidence;report.runs.push(successful);
 await page.screenshot({path:path.join(out,`${viewport.width}-completed.png`)});report.captures.push(`${viewport.width}-completed.png`);
 pass(`${viewport.width}: production worker startup, actual applied-demand optimisation, independent rebuilt-source acceptance, progress, interaction and heartbeat`);
 if(viewport.width===1440){
  await prepare(100);await begin();await page.waitForFunction(()=>window.__beamSawHarness.evidence.events.some(e=>e.stage==='strategy'),undefined,{timeout:60000});await page.getByRole('button',{name:'Cancel optimisation',exact:true}).click();const cancelled=await done();assert.equal(cancelled.error,'cancelled');assert.equal(cancelled.workers.active,0);pass('Actual active 100-component strategy cancellation terminates worker and accepts no partial result');
  await prepare(11);await begin();await page.waitForFunction(()=>window.__beamSawHarness.evidence.running);await page.evaluate(()=>window.__beamSawHarness.changeKerf());const stale=await done();assert.equal(stale.error,'stale-source');assert.equal(stale.workers.active,0);pass('Applied saw-setting change during actual execution rejects late result');
  await prepare(11);await page.evaluate(()=>{window.__oldCode=null;window.__beamSawHarness.start().catch(e=>{window.__oldCode=e.code;});});await begin();const replacement=await done();assert.equal(replacement.error,null);assert.equal(await page.evaluate(()=>window.__oldCode),'replaced');assert.equal(replacement.workers.active,0);pass('Replacement job releases previous worker and only replacement completes');
  await page.evaluate(()=>{window.__corruptNextResult=true;});await begin();const corrupt=await done();assert.equal(corrupt.error,'invalid-inputs');assert.equal(corrupt.workers.active,0);pass('Actual independent acceptance worker rejects corrupted returned layout');
  await page.evaluate(()=>{window.__malformNextRequest=true;});await begin();const failed=await done();assert.equal(failed.error,'execution-failure');assert.equal(failed.workers.active,0);pass('Malformed real worker request produces structured execution failure and cleanup');
  await page.evaluate(()=>{window.__failNextWorker=true;});await begin();const unavailable=await done();assert.equal(unavailable.error,'worker-unavailable');assert.equal(unavailable.workers.active,0);pass('Worker initialization unavailable is explicit, with no synchronous fallback');
  for(let i=0;i<3;i++){await begin();const run=await done();assert.equal(run.error,null);assert.equal(run.workers.active,0);}
  pass('Three repeated real jobs release all worker instances');
  // A complete 100-component browser run is measured separately from cancellation.
  await prepare(100);const preparation100=await page.evaluate(()=>window.__beamSawHarness.evidence);await begin();await page.getByLabel('Responsiveness interaction').fill('100 component real solve');const hundred=await done();assert.equal(hundred.error,null);assert.equal(hundred.evidence.summary.metrics.placed,100);assert.equal(hundred.workers.active,0);hundred.viewport=viewport;hundred.preparationEvidence=preparation100;hundred.mainThreadHeap=await cdp.send('Runtime.getHeapUsage');report.runs.push(hundred);pass('100-component actual production browser solve and independent acceptance complete');
  await prepare(500);const beforeLimit=await page.evaluate(()=>window.__workerCounts.created);await begin();const limited=await done();assert.equal(limited.error,'resource-limit-exceeded');assert.equal(limited.workers.created,beforeLimit);assert.equal(limited.workers.active,0);pass('Browser 100-panel resource envelope refuses 500-panel demand before starting optimisation');
  await page.evaluate(()=>window.__beamSawHarness.dispose());await begin();assert.equal((await done()).error,'disposed');pass('Disposed owner cannot restart a worker');
 }
 assert.equal(await page.locator('canvas').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await context.close();
}
// The malformed request deliberately throws inside a worker; expected worker
// error is handled by the client. Page exceptions must remain absent.
assert.deepEqual(report.errors,[]);assert.deepEqual(report.consoleErrors.filter(e=>!e.includes('Malformed preparation worker request')),[]);assert.deepEqual(report.networkErrors,[]);
await fs.writeFile(path.join(out,'validation.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({groups:report.checks.length,runs:report.runs.map(r=>({viewport:r.viewport,totalMs:r.evidence.timings.totalMs,synchronousStartMs:r.evidence.timings.synchronousStartMs,maxHeartbeatGapMs:Math.max(...r.evidence.gaps.map(g=>g.ms)),longTasks:r.evidence.longTasks.length,heap:r.mainThreadHeap})),errors:report.errors},null,2));
}finally{await browser.close();}
