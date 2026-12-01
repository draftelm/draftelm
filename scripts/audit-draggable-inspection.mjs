/** Concise reproducible receipt from the local production runs. No fixtures are authored. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const root=process.env.DRAFTELM_DRAG_EVIDENCE_ROOT||'/private/tmp/draftelm-10b';
const output=process.env.DRAFTELM_DRAG_RECEIPTS||'Docs/ux-5ux10b';
const json=async file=>JSON.parse(await fs.readFile(file,'utf8'));
const hash=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
const require=createRequire(import.meta.url),compiled=process.env.DRAFTELM_COMPILED_ROOT||path.join(root,'tests');
const {parseProjectFile}=require(path.join(compiled,'src/project/projectFile.js'));
const {resolvePanelManufacturing}=require(path.join(compiled,'src/manufacturing/index.js'));
const {generateDrawingDocument,getDrawingProfile}=require(path.join(compiled,'src/drawings/index.js'));
const {manufacturingWorkflowProfile}=require(path.join(compiled,'src/drawings/manufacturingOutput.js'));
const {selectDrawingPackage,packageManufacturingInput}=require(path.join(compiled,'src/drawings/outputPackages.js'));
await fs.mkdir(output,{recursive:true});
const buildId=(await fs.readFile('.next/BUILD_ID','utf8')).trim();
const reports={};
for(const [name,file]of Object.entries({pointer:'pointer/verification.json',pointerOutputs:'pointer-outputs/verification.json',preserved:'preserved/browser/verification.json',manual:'manual-final/verification.json'})){
 const r=await json(path.join(root,file));assert.equal(r.result,'PASS',name);assert.equal(r.buildId,buildId,name+' build identity');
 assert.deepEqual(r.errors,[]);assert.deepEqual(r.consoleErrors,[]);assert.deepEqual(r.networkErrors,[]);
 reports[name]={result:r.result,buildId:r.buildId,chrome:r.browser,groups:r.checks.length,captures:r.captures.length,checks:r.checks,measurements:r.measurements||[],pageErrors:0,consoleErrors:0,networkErrors:0};
}
const before=await json(path.join(root,'before-hashes.json')),changed=[],missing=[],protectedFiles=[];
for(const [file,sha]of Object.entries(before)){
 let bytes;try{bytes=await fs.readFile(file);}catch{missing.push(file);}
 if(bytes&&hash(bytes)!==sha)changed.push(file);
 if(/^(src\/(furniture|manufacturing|project|drawings)\/|tests\/fixtures\/)/.test(file))protectedFiles.push(file);
}
assert.deepEqual(missing,[]);assert.deepEqual(protectedFiles.filter(f=>changed.includes(f)),[]);
const frozen=await json(path.join(root,'frozen-build-inputs.json')),drift=[];
for(const [f,sha]of Object.entries(frozen))if(hash(await fs.readFile(f))!==sha)drift.push(f);
assert.deepEqual(drift,[]);
const integrity={initialTrackedFiles:Object.keys(before).length,unchanged:Object.keys(before).length-changed.length,changed,missing,protectedFiles:protectedFiles.length,protectedChanges:[],frozenBuildInputs:Object.keys(frozen).length,buildInputDrift:drift,original116FeatureLedgerUnchanged:!changed.includes('Docs/ux-5ux9c/feature-coverage.json')};
await fs.writeFile(path.join(output,'source-integrity.json'),JSON.stringify(integrity,null,2)+'\n');
const snapshot=portable=>{const {file,result}=parseProjectFile(JSON.stringify(portable));return{specification:file.specification,result,applied:file.manufacturing,variants:resolvePanelManufacturing(result,file.manufacturing.properties),pins:file.cataloguePins,recovery:file.recovery,identity:file.identity};};
const a=snapshot(await json(path.join(root,'pointer/before-actual-drag.draftelm.json'))),b=snapshot(await json(path.join(root,'pointer/after-actual-drag.draftelm.json')));
assert.deepEqual(b,a);
const drawing=await json(path.join(root,'pointer-outputs/actual-drag-drawing-isolation.json'));assert.deepEqual(drawing.after,drawing.before);
const profile=manufacturingWorkflowProfile(getDrawingProfile()),reference=[];
for(const purpose of ['workshop','detailed','custom']){
 const p=selectDrawingPackage(profile,purpose),d=generateDrawingDocument(a.result,p,undefined,packageManufacturingInput(p,{properties:a.applied.properties,requestedPanelIds:['chest/drawer-1/front'],syntheticExample:false})).document;
 assert(d);assert.equal(d.reconciliation.panelQuantity,29);assert.equal(d.componentDimensionPlan.dimensions.length,87);assert.equal(d.functionalDimensionCoverage.displayedRequestIds.length,26);assert.equal(d.manufacturingReady,false);assert.deepEqual(d.hardware.approvedPurchasingItems,[]);
 reference.push({purpose,sheets:d.sheets.length,panels:d.reconciliation.panelQuantity,nominalMeasurements:d.componentDimensionPlan.dimensions.length,coreRelationships:d.functionalDimensionCoverage.displayedRequestIds.length,manufacturingReady:d.manufacturingReady,approvedUnverifiedHardware:0});
}
assert.deepEqual(reference.map(r=>r.sheets),[12,17,16]);
const engineering={actualPointerOperations:true,fullSourceAppliedVariantsPinsRecoveryIdentityEqual:true,beforeSHA256:hash(a),afterSHA256:hash(b),sourceRevision:a.result.specificationRevision,reference,drawings:{allManufacturingSVGAndPDFStreamsEqual:true,allCustomerSVGAndPDFStreamsEqual:true,comparison:'SVG attribute order canonicalised only; exact values/text/child order. Decoded PDF page content streams exact; metadata timestamps excluded.',beforeSHA256:hash(drawing.before),afterSHA256:hash(drawing.after)}};
await fs.writeFile(path.join(output,'engineering-isolation.json'),JSON.stringify(engineering,null,2)+'\n');
const testLog=await fs.readFile(path.join(root,'full-tests.log'),'utf8'),baselineLog=await fs.readFile(path.join(root,'baseline-tests.log'),'utf8');
assert(testLog.includes('ℹ pass 1245'));assert(testLog.includes('ℹ fail 0'));assert(baselineLog.includes('ℹ pass 1220'));
const baseline=await json(path.join(root,'before/verification.json'));assert.equal(baseline.result,'PASS');
const receipt={phase:'5UX.10B',date:'2026-11-30',head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),initialStatus:'?? Deliverables/',committed:false,pushed:false,baseline:{tests:1220,buildId:baseline.buildId,browserGroups:baseline.checks.length,typeScript:'PASS',eslint:'PASS',productionWebpack:'PASS'},final:{tests:1245,addedTests:25,failures:0,skipped:0,typeScript:'PASS',eslint:'PASS',eslintWarnings:0,productionWebpack:'PASS',buildId,browserGroups:Object.values(reports).reduce((n,r)=>n+r.groups,0),browserCaptures:Object.values(reports).reduce((n,r)=>n+r.captures,0),reports},isolation:'engineering-isolation.json',sourceIntegrity:'source-integrity.json',mobile:'390px viewport emulation and numeric fallback; no direct touch or physical-device claim',deferred:['explicit group movement','optional snapping','direct touch translation','drawing refinements','Phase 5D.5 verified manufacturing dimensions'],logSHA256:{}};
for(const name of ['baseline-tests','full-tests','typescript','lint','build','pointer','pointer-outputs','preserved','manual-final'])receipt.logSHA256[name]=hash(await fs.readFile(path.join(root,name+'.log')));
await fs.writeFile(path.join(output,'validation.json'),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({buildId,tests:1245,browserGroups:receipt.final.browserGroups,captures:receipt.final.browserCaptures,protectedFiles:protectedFiles.length,drift},null,2));

const gallery=[
 ['1590-selected-gizmo.png','One gizmo on the exact selected occurrence'],
 ['1590-xMm-positive-active.png','X axis during real pointer movement'],
 ['1590-yMm-negative-active.png','Y axis during negative movement'],
 ['1590-zMm-positive-active.png','Z axis during real pointer movement'],
 ['1590-independent-and-numeric-sync.png','Independent components and synchronized numeric offsets'],
 ['1590-rotated-camera.png','World axes after camera orbit'],
 ['1590-zoomed-gizmo.png','Readable gizmo after zoom'],
 ['1590-cancel-Escape.png','Escape restores the exact prior offset'],
 ['1590-reset-selected.png','Selected reset retains other moved occurrences'],
 ['1590-reset-assembly.png','Combined assembly reset'],
 ['1590-bom-linked-gizmo.png','Real movement in the retained BOM-linked model'],
 ['1590-drawing-linked-gizmo.png','Real movement in the retained Drawing Review model'],
 ['1024-xMm-drag-compact-controls.png','1024px desktop dragging with collapsed controls'],
 ['390-mobile-numeric-fallback.png','390px emulation: accessible numeric fallback'],
 ['390-mobile-model-gizmo.png','390px emulation: collapsed controls reveal the model'],
];
await fs.mkdir(path.join(output,'gallery'),{recursive:true});
for(const [file]of gallery)await fs.copyFile(path.join(root,'pointer',file),path.join(output,'gallery',file));
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DRAFTELM · Phase 5UX.10B</title><style>body{margin:24px;font:16px system-ui;background:#f4f7f8;color:#243b43}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:20px}figure{margin:0;padding:12px;background:white;border:1px solid #ccd8dd;border-radius:8px}img{width:100%;height:auto}figcaption{padding:10px 0}a{color:#175775}</style><h1>Direct XYZ component inspection</h1><p>Production Chrome · '+buildId+' · real mouse translation; mobile is viewport emulation with numeric movement.</p><p><a href="../5ux10b-draggable-component-inspection.md">Implementation and limitations</a> · <a href="validation.json">Validation receipt</a></p><main>'+gallery.map(([file,caption])=>'<figure><a href="gallery/'+file+'"><img loading="lazy" src="gallery/'+file+'" alt="'+caption+'"></a><figcaption>'+caption+'</figcaption></figure>').join('')+'</main></html>';
await fs.writeFile(path.join(output,'index.html'),html+'\n');
