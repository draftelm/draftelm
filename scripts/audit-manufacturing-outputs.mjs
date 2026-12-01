/** Generate reviewable phase fixtures; never replaces accepted golden files. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
const require=createRequire(import.meta.url),compiled=process.env.DRAFTELM_COMPILED_ROOT||'/private/tmp/draftelm-5d5c2/compiled',before=process.env.DRAFTELM_BASELINE_COMPILED_ROOT||'/private/tmp/draftelm-5d5c1/compiled',out=process.env.DRAFTELM_UX_ARTIFACTS||'/private/tmp/draftelm-5d5c2/outputs';
const mod=(root,file)=>require(path.join(root,'src',file));
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
function vectorSvg(d,doc,s){const primitives=d.plotSheet(doc,s);return renderToStaticMarkup(React.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:`0 0 ${s.widthMm} ${s.heightMm}`,style:{background:'white',color:'black'}},primitives.map((e,i)=>React.createElement(e.kind==='polygon'?'polygon':e.kind==='circle'?'circle':e.kind==='line'?'line':'text',{key:i,...e.kind==='line'?{x1:e.from.x,y1:e.from.y,x2:e.to.x,y2:e.to.y,stroke:'currentColor',strokeWidth:e.width,strokeDasharray:e.dash?.join(' ')}:e.kind==='polygon'?{points:e.points.map(p=>`${p.x},${p.y}`).join(' '),fill:'currentColor'}:e.kind==='circle'?{cx:e.center.x,cy:e.center.y,r:e.radius,stroke:'currentColor',strokeWidth:e.width,fill:e.filled?'currentColor':'none'}:{x:e.at.x,y:e.at.y,fontFamily:'Arial, Helvetica, sans-serif',fontSize:e.size,fontWeight:e.bold?700:400,textAnchor:e.align==='middle'?'middle':'start',transform:e.rotation?`rotate(${e.rotation} ${e.at.x} ${e.at.y})`:undefined}},e.kind==='text'?e.text:undefined))));}
const hash=v=>createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
await fs.mkdir(out,{recursive:true});
function base(root){const f=mod(root,'furniture'),m=mod(root,'manufacturing'),d=mod(root,'drawings'),source=f.generateFurniture(f.createDemoChestSpecification()),properties=m.createPanelManufacturingDocument(source),profile=d.getDrawingProfile();return {source,properties,profile,invariants:{source,properties,nominal:d.createComponentDimensionPlan(source,profile).dimensions,functional:d.createFunctionalDimensionPlan(source,profile).requests}};}
const old=base(before),fresh=base(compiled);assert.deepEqual(old.invariants,fresh.invariants);
const receipt={phase:'5D.5C.2',engineering:{equal:true,panels:29,nominal:87,core:26},cases:[],customer:[],grouping:[]};
const {createAppliedManufacturingProjection}=mod(compiled,'manufacturing/dimensions/applied');
async function record(root,name,source,properties,configuration,projectId){
 const d=mod(root,'drawings'),{exportDrawingPDF}=mod(root,'drawings/pdf'),{selectDrawingPackage,packageManufacturingInput}=mod(root,'drawings/outputPackages'),{manufacturingWorkflowProfile}=mod(root,'drawings/manufacturingOutput');
 const dir=path.join(out,name);await fs.mkdir(dir,{recursive:true});
 const baseProfile=manufacturingWorkflowProfile(d.getDrawingProfile()),input={properties,requestedPanelIds:['chest/drawer-1/front'],syntheticExample:false,...configuration?{appliedProcess:{projectId,configuration}}:{}};
 if(root===compiled&&configuration){const p=createAppliedManufacturingProjection(source,properties,configuration,projectId);receipt.grouping.push({name,physical:p.quantity,variants:p.variants.length,members:p.variants.map(v=>({id:v.id,quantity:v.quantity,ids:v.componentIds}))});}
 const result={key:name,packages:{}};
 for(const purpose of ['custom','workshop','detailed']){
  const profile=selectDrawingPackage(baseProfile,purpose),generated=d.generateDrawingDocument(source,profile,undefined,packageManufacturingInput(profile,input));assert(generated.document,generated.issues.join('; '));const doc=generated.document;
  const sheets=doc.sheets.map(s=>({id:s.id,entitySha256:hash(d.plotSheet(doc,s))}));
  result.packages[purpose]={count:sheets.length,sheets};
  await fs.writeFile(path.join(dir,purpose+'-sheets.json'),JSON.stringify(doc.sheets.map(s=>({id:s.id,subject:s.metadata.subject,componentId:s.manufacturingComponentId})),null,2));
  // Representative vector previews and actual PDF, not raster substitutes.
  for(const s of doc.sheets.filter(s=>s.id==='GA-001'||s.id==='CP-001'||s.manufacturingComponentId==='chest/drawer-1/front'))await fs.writeFile(path.join(dir,purpose+'-'+s.id+'.svg'),vectorSvg(d,doc,s));
  await fs.writeFile(path.join(dir,purpose+'.pdf'),await exportDrawingPDF(doc));
  console.log(name,purpose,sheets.length,'pages');
 }
 receipt.cases.push(result);
}
await record(before,'before-reference',old.source,old.properties);
await record(compiled,'after-legacy-reference',fresh.source,fresh.properties);
await record(compiled,'after-live-reference',fresh.source,fresh.properties,{schemaVersion:1,assignments:[]},'reference-project');
const {outputFixture}=require(path.join(compiled,'tests/manufacturingOutputFixtures.js'));
const f=outputFixture();await record(compiled,'after-applied-D',f.source,f.document,f.configuration,f.projectId);
// Customer unchanged across paper, colour, branding/notes, and all three types.
async function customer(root,format,colour){const {generateCustomerDrawings}=mod(root,'drawings/customer/generate'),{defaultCustomerPreferences}=mod(root,'drawings/customer/preferences'),{exportCustomerDrawingPDF}=mod(root,'drawings/customer/pdf');const b=base(root),prefs=defaultCustomerPreferences();prefs.paper=format;prefs.colourMode=colour;prefs.metadata={...prefs.metadata,company:"DRAFTELM test company",customer:"Synthetic customer",notes:"Customer protection fixture"};const r=generateCustomerDrawings(b.source,b.properties,prefs,{id:'baseline-test-project',name:'Baseline comparison'});assert(r.document);const pdf=await PDFDocument.load(await exportCustomerDrawingPDF(r.document));const streams=pdf.getPages().map(p=>{const c=p.node.Contents();return(c?.asArray?c.asArray():[c]).filter(Boolean).map(ref=>{const raw=pdf.context.lookup(ref);return raw instanceof PDFRawStream?hash(decodePDFRawStream(raw).decode()):null;});});return {sheets:r.document.sheets,streams};}
for(const paper of ['A3','A4'])for(const colour of ['colour','monochrome']){const a=await customer(before,paper,colour),b=await customer(compiled,paper,colour);assert.deepEqual(b,a);receipt.customer.push({paper,colour,exactEntitiesAndPdfStreams:true});}
const reference=receipt.cases.find(c=>c.key==='after-legacy-reference');const fixture={phase:'5D.5C.2',historicalFixture:'manufacturing-corrections-v1.json',cases:[{key:'reference',sheets:reference.packages.custom.sheets}],packages:receipt.cases};
await fs.writeFile(path.join(out,'pending-manufacturing-fixture.json'),JSON.stringify(fixture,null,2));await fs.writeFile(path.join(out,'audit.json'),JSON.stringify(receipt,null,2));console.log('PASS unchanged engineering and Customer entities/PDF streams; pending Manufacturing fixture requires visual review');
