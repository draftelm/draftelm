import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planningFixture,planningPreparationFixture,refreshFixture} from './sheetOptimisationFixtures';
import {createPlanningJob,solvePlanningJob,validatePlanningResult} from '../src/manufacturing/nesting';
import {assertCurrentPlanningJob,validateSettings} from '../src/manufacturing/nesting/job';
import {compactPlanningJob,expandPlanningJob,compactPlanningResult,expandPlanningResult,packPlanningData,unpackPlanningData} from '../src/manufacturing/nesting/compact';
import {verifyAppliedManufacturingProjection} from '../src/manufacturing/dimensions/applied';
import {PreparedPlanningClient} from '../src/manufacturing/nesting/preparedClient';
import type {PreparationWorker} from '../src/manufacturing/nesting/preparedClient';
import {executePreparedRequest} from '../src/manufacturing/nesting/preparedExecution';
import type {PreparedRequest,PreparedResponse} from '../src/manufacturing/nesting/preparedProtocol';
import {validateRequest,validateResponse} from '../src/manufacturing/nesting/protocol';
const fixture=planningFixture([{u:100,v:100},{u:100,v:100}],203,100);
const job=createPlanningJob(fixture), result=solvePlanningJob(job,fixture);
for(const kerf of [0,3,3.2,3.5,4,4.4,6.25])test(`analytical explicit saw kerf ${kerf} mm preserves blank, actual cut strip and material`,()=>{
  const f={...fixture,settings:{...fixture.settings,kerf},stocks:structuredClone(fixture.stocks)};f.stocks[0].sheetU=200+kerf;
  const j=createPlanningJob(f),r=solvePlanningJob(j,f);assert.equal(r.metrics.sheets,1);assert.equal(r.metrics.placed,2);assert.equal(r.metrics.placedArea,20000);assert.equal(r.metrics.kerfArea,kerf*100);assert.equal(r.metrics.residualArea,0);assert.equal(r.metrics.trimArea,0);
  assert.equal(r.sheets[0].cutOrder.length,1);const cut=r.sheets[0].nodes.find(n=>n.kind==='cut')!;assert.equal(cut.kerf,kerf);assert.equal(cut.position,100);assert.equal(r.sheets[0].placements[1].x,100+kerf);
  assert(r.sheets[0].placements.every(p=>p.blank.u===100&&p.blank.v===100));assert.equal(r.metrics.rawArea,r.metrics.placedArea+r.metrics.kerfArea);assert(validatePlanningResult(j,r).valid);
});
for(const kerf of [undefined,-1,NaN,Infinity,'3.2',null])test(`invalid/missing saw kerf ${String(kerf)} is refused`,()=>{
  const settings={...fixture.settings,kerf} as typeof fixture.settings;assert(validateSettings(settings,fixture.stocks).length>0);
});
test('trim total excludes boundary allowance once and exact fit needs no trailing kerf',()=>{
  const f={...fixture,stocks:structuredClone(fixture.stocks),settings:{...fixture.settings,trim:{left:2,right:3,top:4,bottom:5}}};f.stocks[0].sheetU=208;f.stocks[0].sheetV=109;const j=createPlanningJob(f),r=solvePlanningJob(j,f);
  assert.equal(r.metrics.kerfArea,300);assert.equal(r.metrics.trimArea,208*109-203*100);assert.equal(r.metrics.residualArea,0);assert.equal(r.sheets[0].placements[0].x,2);assert.equal(r.sheets[0].placements[0].y,4);
});
test('compact job round trip preserves complete evidence and exact semantic result',()=>{
  const packet=compactPlanningJob(job),copy=expandPlanningJob(structuredClone(packet));assert.deepEqual(copy,job);assert(Object.isFrozen(copy));assert(Object.isFrozen(copy.included[0].candidate.frame));
  assert(validatePlanningResult(copy,result).valid);assert.deepEqual(expandPlanningResult(copy,compactPlanningResult(job,result)),result);
  assert(copy.included[0].candidate===copy.assembly.candidates.find(c=>c.exactOccurrenceIds[0]===copy.included[0].occurrenceId));
  assert(JSON.stringify(packet).length<JSON.stringify(job).length/2);
});
test('compact encoding preserves canonical provenance strings, decimals and dangerous property names as data',()=>{
  const value=JSON.parse('{"__proto__":{"value":3.2},"text":"'+('x'.repeat(300))+'"}');assert.deepEqual(unpackPlanningData(packPlanningData(value)),value);assert.equal(({} as {value?:number}).value,undefined);
});
for(const mutate of [
  (p:ReturnType<typeof compactPlanningJob>)=>{p.root=-1;},
  (p:ReturnType<typeof compactPlanningJob>)=>{p.version=2 as 1;},
  (p:ReturnType<typeof compactPlanningJob>)=>{p.records[0]={kind:'array',refs:[0]};},
  (p:ReturnType<typeof compactPlanningJob>)=>{p.records[p.root]={kind:'object',entries:[['x',99999999]]};},
])test('malformed compact references cannot resolve into trusted demand',()=>{const p=structuredClone(compactPlanningJob(job));mutate(p);assert.throws(()=>expandPlanningJob(p));});
test('immutable sharing cannot alter captured candidate requirements',()=>{
  assert.throws(()=>{job.included[0].candidate.cuttingBlankMm.u=5;});assert.throws(()=>{result.sheets[0].placements[0].frame.orientation.u.axis='z';});
  assert.equal(fixture.projection.occurrences[0].result.cuttingBlank.state,'known');
});
test('invalid output provenance references, blank overrides and invalid geometry are rejected',()=>{
  const compact=structuredClone(compactPlanningResult(job,result));compact.sheets[0].placements[0].candidateIndex=999;assert.throws(()=>expandPlanningResult(job,compact));
  const altered=structuredClone(compactPlanningResult(job,result));Object.assign(altered.sheets[0].placements[0],{blank:{u:1,v:1,t:18}});assert.throws(()=>expandPlanningResult(job,altered));
  const geometry=structuredClone(compactPlanningResult(job,result));geometry.sheets[0].placements[0].width=1;assert.equal(validatePlanningResult(job,expandPlanningResult(job,geometry)).valid,false);
});
test('factory projection reuse verifies exact source records without changing the calculation',()=>{
  assert.equal(verifyAppliedManufacturingProjection(fixture.source,fixture.document,fixture.config,fixture.projectId,fixture.projection),fixture.projection);
  assertCurrentPlanningJob(job,fixture);assert.deepEqual(verifyAppliedManufacturingProjection(fixture.source,fixture.document,fixture.config,fixture.projectId,structuredClone(fixture.projection)),fixture.projection);
  const altered=structuredClone(fixture.projection);altered.quantity++;assert.throws(()=>verifyAppliedManufacturingProjection(fixture.source,fixture.document,fixture.config,fixture.projectId,altered));
});
for(const field of ['geometry','material','edge','grain','face','process','revision','stock','kerf','trim','strategy','project'] as const)test(`exact reuse invalidates ${field} changes`,()=>{
  const f=structuredClone(fixture);
  if(field==='geometry'){const p=f.source.components[0];if(p.kind==='panel')p.dimensions.x++;}
  if(field==='material')f.document.panels[0].material={status:'unassigned',reason:'changed'};
  if(field==='edge')f.document.panels[0].edges[0].treatment={status:'unassigned',reason:'changed'};
  if(field==='grain')f.document.panels[0].grain={status:'unassigned',reason:'changed'};
  if(field==='face')f.document.panels[0].faces[0].requirements={status:'unassigned',reason:'changed'};
  if(field==='process')f.config.assignments=[];
  if(field==='revision')f.source.specificationRevision+='changed';
  if(field==='stock')f.stocks[0].sheetU++;
  if(field==='kerf')f.settings.kerf+=.2;
  if(field==='trim')f.settings.trim.left++;
  if(field==='strategy')f.settings.limits.strategies--;
  if(field==='project')f.projectId+='opened';
  assert.throws(()=>assertCurrentPlanningJob(job,f));
});
test('new applied calculation accepts refreshed source while old job remains stale',()=>{
  const f=structuredClone(fixture);f.document.panels[0].grain={status:'provisional',reason:'reviewed',value:{direction:'longitudinal',sense:'positive'}};refreshFixture(f);assert.throws(()=>assertCurrentPlanningJob(job,f));assert.doesNotThrow(()=>createPlanningJob(f));
});
test('deterministic work limit retains validated incumbent without global impossibility claim',()=>{
  const f={...fixture,settings:{...fixture.settings,limits:{...fixture.settings.limits,maxWork:1}}};const j=createPlanningJob(f),r=solvePlanningJob(j,f);assert(r.search.limitReached);assert.equal(r.search.work,1);assert.equal(r.search.optimality,'not-proven');assert(validatePlanningResult(j,r).valid);
});
test('protocol refuses malformed messages and invalid progress numbers',()=>{
  for(const value of [null,{}, {protocol:9},{protocol:1,jobId:'x',binding:'x',appliedSourceIdentity:'x',configurationBinding:'x',type:'progress',progress:{stage:'strategy',strategy:1,strategies:8,work:NaN}}]){assert.equal(validateRequest(value),false);assert.equal(validateResponse(value),false);}
});
function mocked(tamper?:(r:PreparedResponse,request:PreparedRequest)=>PreparedResponse){
  const workers:(PreparationWorker&{terminated:boolean;requests:PreparedRequest[]})[]=[];
  const factory=()=>{const w:typeof workers[number]={terminated:false,requests:[],onmessage:null,onerror:null,onmessageerror:null,terminate(){this.terminated=true;},postMessage(request){this.requests.push(request);queueMicrotask(()=>{if(w.terminated)return;executePreparedRequest(request,r=>{if(!w.terminated)w.onmessage?.({data:tamper?tamper(r,request):r} as MessageEvent);});});}};workers.push(w);return w;};
  return {workers,client:new PreparedPlanningClient(factory,5000)};
}
const prep=()=>planningPreparationFixture([{u:100,v:100},{u:100,v:100}],203,100);
test('prepared execution uses real applied demand, independent acceptance, progress and two sequential clean workers',async()=>{
  const f=prep(),{client,workers}=mocked(),progress:string[]=[];const output=await client.start(f,()=>f,e=>progress.push(e.stage));assert.equal(output.result.metrics.placed,2);assert.equal(output.result.productionEligible,false);assert(progress.includes('preparation')&&progress.includes('validation')&&progress.includes('acceptance'));assert.equal(workers.length,2);assert(workers.every(w=>w.terminated&&w.onmessage===null&&w.onerror===null&&w.onmessageerror===null));assert.equal(client.retainedResult?.status,'current');assert(Object.isFrozen(output));client.dispose();assert.equal(client.retainedResult,null);
});
test('cancellation releases worker and rejects partial solution, next execution succeeds',async()=>{
  const f=prep(),{client,workers}=mocked();const p=client.start(f,()=>f);client.cancel();await assert.rejects(p,{code:'cancelled'});assert.equal(client.retainedResult,null);assert(workers[0].terminated);await client.start(f,()=>f);client.dispose();
});
test('replacement job cannot accept a late old result',async()=>{
  const f=prep(),{client,workers}=mocked();const old=client.start(f,()=>f);const newer=client.start(f,()=>f);await assert.rejects(old,{code:'replaced'});await newer;assert(workers.every(w=>w.terminated));client.dispose();
});
test('late source and saw setting changes reject completed results',async()=>{
  const f=prep(),{client}=mocked();const p=client.start(f,()=>f,e=>{if(e.stage==='strategy')f.settings.kerf=3.2;});await assert.rejects(p,{code:'stale-source'});assert.equal(client.retainedResult,null);client.dispose();
});
test('independent acceptance rejects corrupted returned layouts',async()=>{
  const f=prep(),{client}=mocked(r=>{if(r.type==='completed')r.output.result.sheets[0].placements[0].width=1;return r;});await assert.rejects(client.start(f,()=>f),{code:'invalid-inputs'});assert.equal(client.retainedResult,null);client.dispose();
});
test('independent acceptance rejects tampered candidate evidence as well as result geometry',async()=>{
  const f=prep(),{client}=mocked(r=>{if(r.type==='completed'){const j=structuredClone(expandPlanningJob(r.output.input));j.included[0].candidate.cuttingBlankMm.u=1;r.output.input=compactPlanningJob(j);}return r;});await assert.rejects(client.start(f,()=>f));client.dispose();
});
test('invalid prepared messages and initialization failures are structured and clean up',async()=>{
  const f=prep(),{client,workers}=mocked(()=>({protocol:2}) as unknown as PreparedResponse);await assert.rejects(client.start(f,()=>f),{code:'execution-failure'});assert(workers[0].terminated);client.dispose();const unavailable=new PreparedPlanningClient(()=>{throw Error('unsupported');});await assert.rejects(unavailable.start(f,()=>f),{code:'worker-unavailable'});unavailable.dispose();
});
test('repeated execution retains only last current result and flags stale source, dispose prevents restart',async()=>{
  const f=prep(),{client,workers}=mocked();for(let i=0;i<3;i++)await client.start(f,()=>f);assert.equal(workers.length,6);assert(workers.every(w=>w.terminated));f.settings.trim.left=.1;assert.equal(client.retainedResult?.status,'stale');client.invalidate();client.dispose();await assert.rejects(client.start(f,()=>f),{code:'disposed'});
});

test('streamed canonical references preserve existing JSON hashes including surrogate boundaries',async()=>{
  const {canonicalDimensionReference,dimensionReference}=await import('../src/manufacturing/dimensions/references');
  const {manufacturingFingerprint}=await import('../src/manufacturing/canonical');
  const values=[null,-0,true,3.2,{'z':'\n\\\t\u0000','a':'x'.repeat(8191)+'😀'+String.fromCharCode(0xd800)+'abc'+String.fromCharCode(0xdc00)},job.included[0].candidate];
  for(const value of values)assert.equal(canonicalDimensionReference(value),dimensionReference(manufacturingFingerprint(value)));
  for(const value of [NaN,undefined,new Date(),Array(2)])assert.throws(()=>canonicalDimensionReference(value));
});

test('compact text factoring preserves arbitrary JSON property order verbatim',()=>{
  const text=JSON.stringify({z:'x'.repeat(500),a:3.2});assert.deepEqual(unpackPlanningData(packPlanningData({text})),{text});
});
test('preparation binding ignores object insertion order but preserves exact JSON-valued string semantics',async()=>{
  const {preparationBinding}=await import('../src/manufacturing/nesting/preparedProtocol');const f=prep();const reordered=Object.fromEntries(Object.entries(f).reverse()) as typeof f;assert.equal(preparationBinding(f),preparationBinding(reordered));
});
test('unresponsive worker times out with resource status and cleanup',async()=>{
  let terminated=false;const c=new PreparedPlanningClient(()=>({onmessage:null,onerror:null,onmessageerror:null,postMessage(){},terminate(){terminated=true;}}),10);const f=prep();await assert.rejects(c.start(f,()=>f),{code:'resource-limit-exceeded'});assert(terminated);c.dispose();
});
test('previous validated result remains current after cancellation and stale after applied change',async()=>{
  const f=prep(),{client}=mocked();const first=await client.start(f,()=>f);const pending=client.start(f,()=>f);client.cancel();await assert.rejects(pending,{code:'cancelled'});assert.equal(client.retainedResult?.output,first);assert.equal(client.retainedResult?.status,'current');f.settings.kerf=4.4;assert.equal(client.retainedResult?.status,'stale');client.dispose();
});
test('progress observer failure terminates the active worker',async()=>{
  const f=prep(),{client,workers}=mocked();await assert.rejects(client.start(f,()=>f,()=>{throw Error('observer');}),{code:'execution-failure'});assert(workers[0].terminated);client.dispose();
});

test('separate sheet roots do not share mutable geometry',()=>{
  const f={...fixture,stocks:structuredClone(fixture.stocks)};f.stocks[0].sheetU=100;const j=createPlanningJob(f),r=solvePlanningJob(j,f);assert.equal(r.sheets.length,2);assert.notEqual(r.sheets[0].nodes[0].rect,r.sheets[1].nodes[0].rect);
});

test('browser operating envelope rejects oversized demand before creating a worker',async()=>{
  const f=planningPreparationFixture(Array.from({length:101},()=>({u:100,v:100})),203,100,undefined,true),{client,workers}=mocked();await assert.rejects(client.start(f,()=>f),{code:'resource-limit-exceeded'});assert.equal(workers.length,0);client.dispose();
});
test('ready-job client independently accepts compact result and disposes listeners',async()=>{
  const {PlanningWorkerClient}=await import('../src/manufacturing/nesting/workerClient');const {solveCapturedPlanningJob}=await import('../src/manufacturing/nesting/solver');
  const workers:import('../src/manufacturing/nesting/workerClient').PlanningWorker[]=[];
  const c=new PlanningWorkerClient(()=>{const w:typeof workers[number]={onmessage:null,onerror:null,onmessageerror:null,terminate(){},postMessage(r){queueMicrotask(()=>{const j=expandPlanningJob(r.input),result=solveCapturedPlanningJob(j);w.onmessage?.({data:{...r,input:undefined,type:'completed',result:compactPlanningResult(j,result)}} as MessageEvent);});}};workers.push(w);return w;});
  const actual=await c.start(job,()=>fixture);assert.deepEqual(actual,result);assert.equal(c.retainedResult?.status,'current');assert(workers.every(w=>w.onmessage===null));c.dispose();
});
test('ready-job client rejects malformed returned geometry and cleans up',async()=>{
  const {PlanningWorkerClient}=await import('../src/manufacturing/nesting/workerClient');let terminated=false;
  const c=new PlanningWorkerClient(()=>{const w:import('../src/manufacturing/nesting/workerClient').PlanningWorker={onmessage:null,onerror:null,onmessageerror:null,terminate(){terminated=true;},postMessage(r){queueMicrotask(()=>{const bad=structuredClone(compactPlanningResult(job,result));bad.sheets[0].placements[0].x=-1;w.onmessage?.({data:{...r,type:'completed',result:bad}} as MessageEvent);});}};return w;});
  await assert.rejects(c.start(job,()=>fixture),{code:'execution-failure'});assert(terminated);c.dispose();
});

test('invalid saw inputs return structured invalid-inputs rather than an execution failure',async()=>{
  const f=prep(),{client}=mocked();f.settings.kerf=-1;await assert.rejects(client.start(f,()=>f),{code:'invalid-inputs'});client.dispose();
});
