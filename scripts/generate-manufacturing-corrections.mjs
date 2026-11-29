/** Capture original source invariants independently of presentation fixtures. Never writes a golden implicitly. */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),build=fs.mkdtempSync('/private/tmp/draftelm-manufacturing-');
try {
 execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--project','tests/tsconfig.json','--outDir',build],{stdio:'inherit'});
 execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--module','CommonJS','--target','ES2017','--jsx','react-jsx','--esModuleInterop','--skipLibCheck','--rootDir','.','--outDir',build,'src/components/drawings/SheetPreview.tsx'],{stdio:'inherit'});
 execFileSync(process.execPath,['-e',String.raw`
 const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{createHash}=require('crypto'),root=process.env.MANUFACTURING_BUILD;
 const api=require(path.join(root,'src/drawings')),furniture=require(path.join(root,'src/furniture')),m=require(path.join(root,'src/manufacturing'));
 const {manufacturingWorkflowProfile}=require(path.join(root,'src/drawings/manufacturingOutput')),{exportDrawingPDF}=require(path.join(root,'src/drawings/pdf'));
 const {selectDrawingPackage,packageManufacturingInput}=require(path.join(root,'src/drawings/outputPackages'));
 const {assessManufacturingPresentation}=require(path.join(root,'src/drawings/presentationValidation'));
 const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Preview=require(path.join(root,'src/components/drawings/SheetPreview')).default;
 const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
 (async()=>{
 const stage=process.env.MANUFACTURING_STAGE||'after',evidenceRoot=process.env.MANUFACTURING_EVIDENCE_ROOT||'/private/tmp/draftelm-9c1',dest=evidenceRoot+'/'+stage+'/generated';fs.mkdirSync(dest,{recursive:true});const manifest={stage,cases:[]};
 for(const key of ['reference','first-angle','three-drawers','five-drawers','inset','a4','a2','a1']){
 const spec=furniture.createDemoChestSpecification();
 if(key==='three-drawers'){spec.dimensions={width:720,height:740,depth:430};spec.drawerCount=3;}
 if(key==='five-drawers'){spec.dimensions={width:1100,height:1120,depth:620};spec.drawerCount=5;}
 if(key==='inset'){spec.construction.fronts.overlay={left:0,right:0,top:0,bottom:0};spec.construction.fronts.rearFaceSetback=18;spec.construction.back.edgeClearance=1;spec.construction.back.rearInset=14;}
 const source=furniture.generateFurniture(spec),properties=m.createPanelManufacturingDocument(source),profile=manufacturingWorkflowProfile(api.getDrawingProfile());
 if(key==='first-angle')profile.sheet.projectionConvention='first-angle';
 if(['a4','a2','a1'].includes(key))profile.sheet.format=key.toUpperCase();
 const input={properties,requestedPanelIds:['chest/drawer-1/front'],syntheticExample:false},generated=api.generateDrawingDocument(source,profile,undefined,input);
 if(!generated.document)throw Error(key+': '+generated.issues.join('; '));
 const d=generated.document,folder=path.join(dest,key);fs.mkdirSync(folder,{recursive:true});
 const invariants={source,properties,revision:d.specificationRevision,componentSchedule:d.componentSchedule,gaDimensions:d.gaPlan.dimensions,componentDimensions:d.componentDimensionPlan.dimensions,functionalDimensions:d.functionalDimensionPlan,hardware:d.hardware,reconciliation:d.reconciliation};
 // Plan bindings include the complete profile; compare actual engineering requests separately.
 delete invariants.functionalDimensions;
 invariants.functionalRequests=d.functionalDimensionPlan.requests;
 fs.writeFileSync(path.join(folder,'invariants.json'),JSON.stringify(invariants,null,2));
 const sheets=d.sheets.map(s=>{const svg=renderToStaticMarkup(React.createElement(Preview,{document:d,sheet:s})),entities=api.plotSheet(d,s);fs.writeFileSync(path.join(folder,s.id+'.svg'),svg);return {printReview:assessManufacturingPresentation(s,entities),id:s.id,subject:s.metadata.subject,scale:s.metadata.scale,entitySha256:sha(entities),svgSha256:sha(svg),views:s.viewports.map(v=>({id:v.id,frame:v.frame,scale:v.scale,dimensions:v.dimensions.map(({id,valueMm,references,semanticDimensionId})=>({id,valueMm,references,semanticDimensionId}))}))};});
 fs.writeFileSync(path.join(folder,'manufacturing.pdf'),await exportDrawingPDF(d));
 const record={key,sheets,assembly:d.sheets.filter(s=>s.assemblyScope).map(s=>({id:s.id,scope:s.assemblyScope,diagnostics:s.assemblyDiagnostics,annotations:s.annotationModel,balloons:s.balloons,views:s.viewports.map(v=>({id:v.id,offsets:v.presentationOffsets}))})),composition:d.compositionReport,panels:source.components.filter(c=>c.kind==='panel').length,invariantsSha256:sha(invariants)};
 fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify(record,null,2));manifest.cases.push(record);
 if(stage==='after'){const before=JSON.parse(fs.readFileSync(evidenceRoot+'/before/generated/'+key+'/invariants.json'));assert.deepEqual(JSON.parse(JSON.stringify(invariants)),before,key+' engineering invariants');}
 console.log(key+': '+sheets.length+' real SVG/PDF sheets');
 if(['reference','three-drawers','five-drawers'].includes(key)){for(const purpose of ['workshop','detailed']){const p=selectDrawingPackage(profile,purpose),r=api.generateDrawingDocument(source,p,undefined,packageManufacturingInput(p,input));if(!r.document)throw Error(r.issues.join('; '));fs.writeFileSync(path.join(folder,purpose+'.pdf'),await exportDrawingPDF(r.document));record[purpose+'Pages']=r.document.sheets.length;
 const packageFolder=path.join(folder,purpose);fs.mkdirSync(packageFolder,{recursive:true});
 const pages=r.document.sheets.map(s=>{const svg=renderToStaticMarkup(React.createElement(Preview,{document:r.document,sheet:s}));fs.writeFileSync(path.join(packageFolder,s.id+'.svg'),svg);return {id:s.id,subject:s.metadata.subject,printReview:assessManufacturingPresentation(s,api.plotSheet(r.document,s)),annotations:s.annotations,views:s.viewports.map(v=>({id:v.id,scale:v.scale,annotations:v.annotations})),table:s.table,diagnostics:s.assemblyDiagnostics};});
 fs.writeFileSync(path.join(packageFolder,'manifest.json'),JSON.stringify({purpose,pages},null,2));}}
 }
 fs.writeFileSync(path.join(dest,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 if(stage==='after'&&process.env.MANUFACTURING_WRITE_FIXTURES!=='1'&&fs.existsSync('tests/fixtures/manufacturing-corrections-v1.json')){
  const expected=JSON.parse(fs.readFileSync('tests/fixtures/manufacturing-corrections-v1.json','utf8'));
  assert.deepEqual(manifest.cases.map(({key,sheets})=>({key,sheets:sheets.map(({id,entitySha256})=>({id,entitySha256}))})),expected.cases,'Reviewed presentation fixtures for all source/paper cases');
  console.log('PASS: all eight reviewed presentation fixtures and exact source invariants');
 }
 if(process.env.MANUFACTURING_WRITE_FIXTURES==='1')fs.writeFileSync('tests/fixtures/manufacturing-corrections-v1.json',JSON.stringify({recipe:'manufacturing-corrections-1',cases:manifest.cases.map(({key,sheets})=>({key,sheets:sheets.map(({id,entitySha256})=>({id,entitySha256}))}))},null,2)+'\n');
 })().catch(e=>{console.error(e);process.exitCode=1});
 `],{stdio:'inherit',env:{...process.env,NODE_PATH:path.join(process.cwd(),'node_modules'),MANUFACTURING_BUILD:build}});
}finally{fs.rmSync(build,{recursive:true,force:true});}
