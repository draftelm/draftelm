/** Compile tests first. One fresh process per case; traces stay outside Git.
 * DRAFTELM_COMPILED_ROOT=... node --max-old-space-size=1024 scripts/benchmark-sheet-performance.mjs 100
 * Optional DRAFTELM_PROFILE=1 instruments inclusive/exclusive stage time. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {getHeapStatistics} from 'node:v8';
const require=createRequire(import.meta.url), compiled=process.env.DRAFTELM_COMPILED_ROOT;
if(!compiled)throw Error('Supply DRAFTELM_COMPILED_ROOT with tests/tsconfig.json output');
const stages={}, stack=[];
function measure(name,fn){return function(...args){const t=performance.now(), row={child:0};stack.push(row);try{return fn(...args);}finally{const elapsed=performance.now()-t;stack.pop();if(stack.length)stack.at(-1).child+=elapsed;const s=stages[name]??={calls:0,inclusiveMs:0,selfMs:0};s.calls++;s.inclusiveMs+=elapsed;s.selfMs+=elapsed-row.child;}};}
if(process.env.DRAFTELM_PROFILE==='1')for(const [file,names] of Object.entries({
 'src/manufacturing/canonical':['manufacturingFingerprint','equalManufacturingData'],
 'src/manufacturing/dimensions/engine':['calculateManufacturingDimensions'],
 'src/manufacturing/dimensions/applied':['createAppliedManufacturingProjection','verifyAppliedManufacturingProjection','partitionAppliedCalculations'],
 'src/manufacturing/dimensions/planning':['assemblePlanningCandidates'],
 'src/manufacturing/nesting/job':['jobBinding','createPlanningJob','assertCurrentPlanningJob'],
 'src/manufacturing/nesting/validator':['validatePlanningResult'],
 'src/manufacturing/nesting/constraints':['orientations','candidateDiagnostics'],
 'src/manufacturing/nesting/metrics':['layoutMetrics','sheetMetrics'],
})){const m=require(path.join(compiled,file+'.js'));for(const name of names)if(m[name])m[name]=measure(name,m[name]);}
const {planningFixture,referencePlanningFixture}=require(path.join(compiled,'tests/sheetOptimisationFixtures.js'));
const {createDemoChestSpecification,generateFurniture}=require(path.join(compiled,'src/furniture/index.js'));
const {createPlanningJob,solvePlanningJob,validateCurrentPlanningResult}=require(path.join(compiled,'src/manufacturing/nesting/index.js'));
const count=Number(process.argv[2]??11), memory=[];
function mark(stage){memory.push({stage,...process.memoryUsage(),peakRssBytes:process.resourceUsage().maxRSS*1024});if(process.env.DRAFTELM_BENCH_RECEIPT)fs.writeFileSync(process.env.DRAFTELM_BENCH_RECEIPT+'.checkpoint.json',JSON.stringify({lastCompletedStage:stage,memory,atMs:performance.now()}));return performance.now();}
const t0=mark('start');
const f=count===11?planningFixture([],1800,2400,(()=>{const s=createDemoChestSpecification();s.drawerCount=1;return generateFurniture(s);})()):count===29?referencePlanningFixture():planningFixture(Array.from({length:count},(_,i)=>({u:180+(i*73%660)+.25,v:140+(i*47%460)+.5})),1800,2400,undefined,true);
const t1=mark('capture'), job=createPlanningJob(f), t2=mark('job'), events=[];
const strategyMeasurements=[];
const result=solvePlanningJob(job,f,{onProgress:e=>events.push(e),onMeasure:(stage,strategy,milliseconds)=>strategyMeasurements.push({stage,strategy,milliseconds})}),t3=mark('solve');
const validation=validateCurrentPlanningResult(job,result,f),t4=mark('acceptance');
if(!validation.valid)throw Error(JSON.stringify(validation));
let transfer=null;
try{const {compactPlanningJob,expandPlanningJob}=require(path.join(compiled,'src/manufacturing/nesting/compact.js'));const a=performance.now(),compact=compactPlanningJob(job),b=performance.now(),json=JSON.stringify(compact),c=performance.now(),cloned=structuredClone(compact),d=performance.now();expandPlanningJob(cloned);const e=performance.now();transfer={prepareMs:b-a,jsonMs:c-b,structuredCloneMs:d-c,expandMs:e-d,jsonBytes:Buffer.byteLength(json),records:compact.records.length};}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
const receipt={count,environment:{node:process.version,platform:os.platform(),arch:os.arch(),cpu:os.cpus()[0].model,logicalCpus:os.cpus().length,totalMemory:os.totalmem(),freeMemory:os.freemem(),execArgv:process.execArgv,heapLimit:getHeapStatistics().heap_size_limit},captureMs:t1-t0,jobMs:t2-t1,solveMs:t3-t2,acceptanceMs:t4-t3,totalMs:t4-t0,metrics:result.metrics,search:result.search,stages,memory,endingMemory:process.memoryUsage(),peakRssBytes:process.resourceUsage().maxRSS*1024,transfer,events,strategyMeasurements};
console.log(JSON.stringify(receipt,null,2));
if(process.env.DRAFTELM_BENCH_RECEIPT)fs.writeFileSync(process.env.DRAFTELM_BENCH_RECEIPT,JSON.stringify(receipt,null,2));
