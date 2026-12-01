/** Render selected actual PDF pages using the installed original CoreGraphics helper. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {PDFDocument} from 'pdf-lib';
const root=process.env.DRAFTELM_UX_ARTIFACTS||'/private/tmp/draftelm-5d5c2/outputs',renderer=process.env.DRAFTELM_PDF_RENDERER||'/private/tmp/draftelm-render-drawing-pdf';
try{await fs.access(renderer);}catch{execFileSync('swiftc',['-module-cache-path','/private/tmp/draftelm-drawing-swift-cache','scripts/render-drawing-pdf.swift','-o',renderer],{stdio:'inherit'});}
for(const scenario of ['before-reference','after-legacy-reference','after-live-reference','after-applied-D'])for(const purpose of ['workshop','detailed']){
 const dir=path.join(root,scenario),rows=JSON.parse(await fs.readFile(path.join(dir,purpose+'-sheets.json'),'utf8'));
 const wanted=rows.map((s,i)=>({...s,index:i})).filter(s=>s.id==='GA-001'||s.id==='CP-001'||s.componentId==='chest/drawer-1/front');
 const original=await PDFDocument.load(await fs.readFile(path.join(dir,purpose+'.pdf'))),pdf=await PDFDocument.create();for(const p of await pdf.copyPages(original,wanted.map(s=>s.index)))pdf.addPage(p);
 const file=path.join(dir,purpose+'-inspection.pdf'),out=path.join(dir,purpose+'-render');await fs.writeFile(file,await pdf.save());await fs.mkdir(out,{recursive:true});execFileSync(renderer,[file,out],{stdio:'inherit'});await fs.writeFile(path.join(out,'source-pages.json'),JSON.stringify(wanted,null,2));
}
