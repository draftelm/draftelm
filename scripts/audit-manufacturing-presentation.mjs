/** Read-only engineering/output comparison. It never regenerates a golden. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument, PDFRawStream, decodePDFRawStream} from 'pdf-lib';
const root='Docs/ux-5ux9c',read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const before=await read(root+'/before/generated/manifest.json'),after=await read(root+'/after/generated/manifest.json');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={phase:'5UX.9C',cases:[],referenceSheets:[],packages:{},originalManufacturingSVGsPreserved:false,customerGoldenUnchanged:false};
for(const current of after.cases){
 const original=before.cases.find(c=>c.key===current.key),base=root+'/before/generated/'+current.key,now=root+'/after/generated/'+current.key;
 assert.deepEqual(current.sheets.map(s=>s.id),original.sheets.map(s=>s.id),current.key+' sheet membership/order');
 const oldInvariant=await read(base+'/invariants.json'),newInvariant=await read(now+'/invariants.json');assert.deepEqual(newInvariant,oldInvariant,current.key+' exact source/applied/measurement/relationship/BOM/revision invariants');
 const oldPDF=await PDFDocument.load(await fs.readFile(base+'/manufacturing.pdf')),newPDF=await PDFDocument.load(await fs.readFile(now+'/manufacturing.pdf'));
 assert.equal(oldPDF.getPageCount(),original.sheets.length);assert.equal(newPDF.getPageCount(),current.sheets.length);
 report.cases.push({key:current.key,exactEngineeringInvariants:true,oldSheetIds:original.sheets.map(s=>s.id),newSheetIds:current.sheets.map(s=>s.id),panels:current.panels,nominalMeasurements:newInvariant.componentDimensions.length,requiredFunctionalRelationships:newInvariant.functionalRequests.filter(r=>r.required).length,oldSheets:original.sheets.length,newSheets:current.sheets.length,oldPDFPages:oldPDF.getPageCount(),newPDFPages:newPDF.getPageCount(),paper:newPDF.getPage(0).getSize(),printFindings:current.sheets.flatMap(s=>s.printReview.findings),compositionDiagnostics:current.composition.diagnostics});
 if(current.key==='reference')for(const s of current.sheets){const o=original.sheets.find(o=>o.id===s.id);assert(o);report.referenceSheets.push({id:s.id,subject:s.subject,originalEntitySha256:o.entitySha256,revisedEntitySha256:s.entitySha256,intentionalPresentationChange:o.entitySha256!==s.entitySha256,oldViews:o.views.map(({id,scale,frame})=>({id,scale,frame})),newViews:s.views.map(({id,scale,frame})=>({id,scale,frame}))});}
}
for(const [key,oldFile,newFile,expected]of [['custom','before/reference-custom.pdf','after/generated/reference/manufacturing.pdf',16],['workshop','before/reference-workshop.pdf','after/generated/reference/workshop.pdf',11],['detailed','before/reference-detailed.pdf','after/generated/reference/detailed.pdf',15]]){
 const old=await PDFDocument.load(await fs.readFile(root+'/'+oldFile)),current=await PDFDocument.load(await fs.readFile(root+'/'+newFile));assert.equal(old.getPageCount(),expected);assert.equal(current.getPageCount(),expected);report.packages[key]={oldPages:old.getPageCount(),newPages:current.getPageCount()};
}
const membership=await read('tests/fixtures/purpose-drawing-packages-v1.json');for(const key of ['workshop','detailed']){report.packages[key].oldAndNewSheetIds=membership.packages[key].map(s=>s.id);report.packages[key].membershipEvidence='Unchanged original fixture; baseline/final automated package-membership assertions and actual PDF page counts';}report.packages.custom.oldAndNewSheetIds=report.referenceSheets.map(s=>s.id);
const original=await read(root+'/before/reference-svgs.json'),historical=await read('Docs/ux-5ux9b/after/reference-svgs.json');assert.deepEqual(original,historical);report.originalManufacturingSVGsPreserved=true;
// The controlled API fixtures and actual UI capture have different view inputs.
// Compare each within its own context; do not claim cross-context byte identity.
const actual=await read(root+'/final-focused/reference-svgs.json'),receipt=await read(root+'/final-focused/verification.json'),parity=await read(root+'/final-focused/vector-parity.json');
assert.equal(receipt.result,'PASS');assert.deepEqual(receipt.errors,[]);assert.deepEqual(receipt.consoleErrors,[]);assert.deepEqual(receipt.networkErrors,[]);
assert.deepEqual(Object.keys(actual),Object.keys(original));assert.equal(parity.records.length,16);assert.equal(parity.rasterImages,0);
const actualPDF=await PDFDocument.load(await fs.readFile(root+'/final-focused/reference-browser-first-angle.pdf'));
const decoded=actualPDF.getPages().map(page=>{const c=page.node.Contents();return(c.asArray?c.asArray():[c]).map(ref=>{const stream=actualPDF.context.lookup(ref);assert(stream instanceof PDFRawStream);return sha(decodePDFRawStream(stream).decode());});});
await fs.writeFile(root+'/final-focused/reference-pdf-streams.json',JSON.stringify(decoded,null,2)+'\n');
report.actualBrowser={buildId:receipt.buildId,sameCaptureVectorParity:parity,referenceSheets:Object.entries(actual).map(([id,svg])=>({id,originalSVG:sha(original[id]),revisedSVG:sha(svg),intentionalPresentationChange:svg!==original[id]})),packages:{}};
for(const [key,file,count]of [['custom','reference-browser-first-angle.pdf',16],['workshop','reference-browser-workshop.pdf',11],['detailed','reference-browser-detailed.pdf',15]]){const p=await PDFDocument.load(await fs.readFile(root+'/final-focused/'+file));assert.equal(p.getPageCount(),count);for(const page of p.getPages()){assert(Math.abs(page.getWidth()-420*72/25.4)<1e-6);assert(Math.abs(page.getHeight()-297*72/25.4)<1e-6);}report.actualBrowser.packages[key]={pages:p.getPageCount(),paperMm:[420,297],sha256:sha(await fs.readFile(root+'/final-focused/'+file))};}
const initial=await read(root+'/validation/initial-file-hashes.json'),changed=[],missing=[],unchanged=[];
for(const [file,hash]of Object.entries(initial)){try{(sha(await fs.readFile(file))===hash?unchanged:changed).push(file);}catch(e){if(e.code==='ENOENT')missing.push(file);else throw e;}}
assert.equal(missing.length,0,'No inherited file may be removed');report.customerGoldenUnchanged=unchanged.includes('tests/fixtures/customer-drawings-v1.json');assert(report.customerGoldenUnchanged);assert(unchanged.includes('tests/fixtures/purpose-drawing-packages-v1.json'));
const sourceAudit={initialFiles:Object.keys(initial).length,unchanged:unchanged.length,intentionallyChanged:changed,missing,protectedFamilies:{}};
for(const prefix of ['src/furniture/','src/manufacturing/','src/project/','src/components/','src/drawings/customer/']){const files=Object.keys(initial).filter(p=>p.startsWith(prefix));assert(files.every(f=>unchanged.includes(f)),prefix+' must retain its inherited bytes');sourceAudit.protectedFamilies[prefix]={count:files.length,allUnchanged:true};}
const build=await read(root+'/validation/build-input-hashes.json'),drift=[];for(const [file,hash]of Object.entries(build.files))if(sha(await fs.readFile(file))!==hash)drift.push(file);assert.equal(drift.length,0);sourceAudit.build={id:build.buildId,inputs:Object.keys(build.files).length,drift};
assert.equal(receipt.buildId,build.buildId,'The focused browser must inspect the frozen production build');
const oldLedger=await read('Docs/ux-5ux9b/feature-coverage.json'),newLedger=await read(root+'/feature-coverage.json');assert.equal(newLedger.entries.length,116);assert.deepEqual(newLedger.entries.map(({id,feature})=>({id,feature})),oldLedger.entries.map(({id,feature})=>({id,feature})));sourceAudit.featureLedger={entries:116,originalIdsAndFeaturesRetained:true};
await fs.writeFile(root+'/validation/output-comparison.json',JSON.stringify(report,null,2)+'\n');await fs.writeFile(root+'/validation/repository-integrity.json',JSON.stringify(sourceAudit,null,2)+'\n');
console.log('PASS: eight exact engineering invariants; original sixteen SVGs preserved; all sixteen presentation changes recorded; packages 11/15/16 retained; protected source families and original goldens unchanged; no missing inherited files or build drift');
