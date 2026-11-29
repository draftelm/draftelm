/** Render actual exported pages; never substitute browser screenshots for PDFs. */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {PDFDocument} from 'pdf-lib';
const root=process.env.MANUFACTURING_EVIDENCE_ROOT||'/private/tmp/draftelm-9c1',renderer=process.env.DRAFTELM_PDF_RENDERER||'/private/tmp/draftelm-render-drawing-pdf';
if(!fs.existsSync(renderer))execFileSync('swiftc',['-module-cache-path','/private/tmp/draftelm-drawing-swift-cache','scripts/render-drawing-pdf.swift','-o',renderer],{stdio:'inherit'});
for(const stage of ['before','after']){
 for(const key of ['reference','first-angle','three-drawers','five-drawers','inset','a4','a2','a1']){
  const dir=path.join(root,stage,'generated',key),source=await PDFDocument.load(fs.readFileSync(dir+'/manufacturing.pdf')),selected=await PDFDocument.create();
  const manifest=JSON.parse(fs.readFileSync(dir+'/manifest.json')),ids=['GA-001','EA-001','DS-001','CS-001'];
  const indices=ids.map(id=>manifest.sheets.findIndex(s=>s.id===id));
  for(const page of await selected.copyPages(source,indices))selected.addPage(page);
  fs.writeFileSync(dir+'/inspection.pdf',await selected.save());execFileSync(renderer,[dir+'/inspection.pdf',dir+'/render'],{stdio:'inherit'});
  fs.writeFileSync(dir+'/render/source-pages.json',JSON.stringify({source:'../manufacturing.pdf',pages:ids.map((id,i)=>({id,originalPage:indices[i]+1}))},null,2));
 }
 for(const purpose of ['workshop','detailed']){
  const dir=path.join(root,stage,'generated','reference');
  execFileSync(renderer,[dir+'/'+purpose+'.pdf',dir+'/'+purpose+'-render'],{stdio:'inherit'});
 }
}
