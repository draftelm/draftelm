/** Verify actual Chrome downloads against captured SVG text, then render real pages. */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {PDFDocument,PDFArray,PDFRawStream,decodePDFRawStream,StandardFonts} from 'pdf-lib';
const root=process.env.DRAFTELM_UX_ARTIFACTS||'/private/tmp/draftelm-5d5c2/browser-final',renderer=process.env.DRAFTELM_PDF_RENDERER||'/private/tmp/draftelm-render-drawing-pdf';
try{await fs.access(renderer);}catch{execFileSync('swiftc',['-module-cache-path','/private/tmp/draftelm-drawing-swift-cache','scripts/render-drawing-pdf.swift','-o',renderer],{stdio:'inherit'});}
const report=JSON.parse(await fs.readFile(path.join(root,'verification.json'),'utf8'));assert.equal(report.result,'PASS');
const result={result:'PASS',cases:[]};
for(const purpose of ['Workshop','Detailed Engineering']){
 const record=report.packages[purpose],file=purpose.replaceAll(' ','-'),pdf=await PDFDocument.load(await fs.readFile(record.pdf));assert.equal(pdf.getPageCount(),record.sheets);
 const selected=record.pages.findIndex(p=>p.id.startsWith('MP-')&&p.label.includes('chest/drawer-1/front'));assert(selected>=0);
 const page=pdf.getPage(selected),contents=page.node.Contents(),stream=(contents instanceof PDFArray?contents.asArray():[contents]).filter(Boolean).map(ref=>{const raw=pdf.context.lookup(ref);return raw instanceof PDFRawStream?Buffer.from(decodePDFRawStream(raw).decode()).toString():'';}).join('\n');
 const svg=await fs.readFile(path.join(root,file+'-component.svg'),'utf8'),text=[...svg.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)].map(m=>m[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#x27;',"'"));
 const font=await pdf.embedFont(StandardFonts.Helvetica);for(const t of text)assert(stream.includes(font.encodeText(t).toString()),`${purpose}: actual PDF missing SVG text ${t}`);
 for(const size of ['600 x 400 x 18 mm','597 x 399.2 x 18 mm','597.75 x 399.4 x 18 mm'])assert(text.join(' ').includes(size));
 assert(Math.abs(page.getWidth()-420*72/25.4)<1e-6);assert(Math.abs(page.getHeight()-297*72/25.4)<1e-6);
 const extracted=await PDFDocument.create(),pages=record.pages.map((p,i)=>({...p,index:i})).filter(p=>p.id.startsWith('MP-')&&p.label.includes('chest/drawer-1/front')||p.id==='MN-001');for(const p of await extracted.copyPages(pdf,pages.map(p=>p.index)))extracted.addPage(p);
 const inspection=path.join(root,file+'-inspection.pdf'),out=path.join(root,file+'-pdf-render');await fs.writeFile(inspection,await extracted.save());await fs.mkdir(out,{recursive:true});execFileSync(renderer,[inspection,out],{stdio:'inherit'});
 result.cases.push({purpose,pdfPages:pdf.getPageCount(),componentPage:selected+1,svgTextItems:text.length,exactSvgTextInPdf:true,physicalPaper:'A3 landscape',renderedPages:pages});
}
await fs.writeFile(path.join(root,'actual-pdf-validation.json'),JSON.stringify(result,null,2));console.log('PASS actual downloaded PDFs: exact captured SVG text, stage values, paper size and rendered source pages');
