/** Read-only engineering/source audit of the actual production Chrome downloads. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),out=process.env.DRAFTELM_UX_ARTIFACTS||'/private/tmp/draftelm-10a/browser';
const {parseProjectFile}=require(path.join(process.env.DRAFTELM_COMPILED_ROOT||'/private/tmp/draftelm-10a/tests','src/project/projectFile.js'));
const {resolvePanelManufacturing}=require(path.join(process.env.DRAFTELM_COMPILED_ROOT||'/private/tmp/draftelm-10a/tests','src/manufacturing/index.js'));
const hash=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const comparisons=[];
for(const width of [1590,1440,1024,390]){
 const before=JSON.parse(await fs.readFile(path.join(out,width+'-before.draftelm.json'),'utf8')),after=JSON.parse(await fs.readFile(path.join(out,width+'-after.draftelm.json'),'utf8'));
 const snapshot=portable=>{const {file,result:source}=parseProjectFile(JSON.stringify(portable));return{specification:file.specification,source,applied:file.manufacturing,variants:resolvePanelManufacturing(source,file.manufacturing.properties),cataloguePins:file.cataloguePins,recovery:file.recovery,identity:file.identity};};
 const a=snapshot(before),b=snapshot(after);assert.deepEqual(b,a);assert(!/manualOffsets|manualInspection|xMm/.test(JSON.stringify(after)));
 comparisons.push({width,equal:true,beforeSHA256:hash(a),afterSHA256:hash(b),sourceRevisionUnchanged:a.source.specificationRevision===b.source.specificationRevision,physicalPanels:a.source.components.filter(p=>p.kind==='panel').length,schemaVersion:after.schemaVersion});
}
const drawing=JSON.parse(await fs.readFile(path.join(process.env.DRAFTELM_DRAWING_ARTIFACTS||out,'drawing-isolation.json'),'utf8'));assert.deepEqual(drawing.after,drawing.before);
const result={phase:'5UX.10A',engineeringComparisons:comparisons,allManufacturingSVGAndDecodedPDFStreamsEqual:true,allCustomerSVGAndDecodedPDFStreamsEqual:true,manufacturingPages:Object.fromEntries(['Custom','Workshop','Detailed Engineering'].map(k=>[k,drawing.after[k].streams.length])),customerPages:drawing.after.customerPDF.length};
await fs.writeFile(path.join(out,'engineering-isolation.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
