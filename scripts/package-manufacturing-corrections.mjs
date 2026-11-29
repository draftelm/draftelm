/** Keep a small representative gallery; full validation packages stay local. */
import fs from 'node:fs';
import path from 'node:path';
import {PDFDocument} from 'pdf-lib';
const root=process.env.MANUFACTURING_EVIDENCE_ROOT||'/private/tmp/draftelm-9c1',out='Docs/ux-5ux9c1';fs.mkdirSync(out,{recursive:true});
const review=await PDFDocument.create(),records=[];
async function add(stage,key,purpose,id,caption){
 const dir=path.join(root,stage,'generated',key),base=purpose?path.join(dir,purpose):dir;
 const manifest=JSON.parse(fs.readFileSync(base+'/manifest.json')),pages=manifest.pages??manifest.sheets,index=pages.findIndex(s=>s.id===id);
 if(index<0)throw Error('Missing real page '+base+'/'+id);
 const pdf=await PDFDocument.load(fs.readFileSync(path.join(dir,purpose?purpose+'.pdf':'manufacturing.pdf')));
 const [page]=await review.copyPages(pdf,[index]);review.addPage(page);
 const name=[stage,key,purpose,id].filter(Boolean).join('-'),render=purpose?path.join(dir,purpose+'-render',`page-${index+1}.png`):path.join(dir,'render',`page-${['GA-001','EA-001','DS-001','CS-001'].indexOf(id)+1}.png`);
 fs.copyFileSync(base+'/'+id+'.svg',out+'/'+name+'.svg');fs.copyFileSync(render,out+'/'+name+'.png');
 records.push({caption,file:name,sourcePDF:path.relative(root,path.join(dir,purpose?purpose+'.pdf':'manufacturing.pdf')),originalPage:index+1,reviewPage:records.length+1,id});
}
for(const id of ['GA-001','EA-001','DS-001'])for(const stage of ['before','after'])await add(stage,'reference',null,id,`${id} — ${stage==='before'?'Checkpoint 4aa4da7':'Corrected Custom'}`);
await add('after','reference','workshop','CP-002','CP-002 — Workshop: same nominal dimensions; concise applied-requirement guidance');
await add('after','reference','detailed','CP-002','CP-002 — Detailed: same nominal dimensions; exact occurrence and measurement-source traceability');
await add('after','reference','workshop','WR-001','Workshop — required assembly values plus supported front-construction relationships');
await add('after','reference','detailed','ED-001','Detailed — source diagnostics and auxiliary references (page 1 of 2)');
await add('after','three-drawers',null,'EA-001','Three drawers — 720 × 740 × 430 mm; fitted group clearance');
await add('after','five-drawers',null,'EA-001','Five drawers — 1100 × 1120 × 620 mm; fitted group clearance, smaller conventional scale');
review.setTitle('DRAFTELM Phase 5UX.9C.1 representative before/after review');review.setSubject('Selected actual exported pages with their original titles, numbering and preliminary status; source page mapping accompanies this PDF');
fs.writeFileSync(out+'/review.pdf',await review.save());fs.writeFileSync(out+'/gallery-pages.json',JSON.stringify(records,null,2)+'\n');
const figures=records.map(r=>`<figure><figcaption><b>${r.caption}</b><br>Original page ${r.originalPage} · <a href="${r.file}.svg">SVG</a> · <a href="review.pdf#page=${r.reviewPage}">actual PDF page</a></figcaption><a href="${r.file}.png"><img src="${r.file}.png" alt="${r.caption}" loading="lazy"></a></figure>`).join('\n');
fs.writeFileSync(out+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>DRAFTELM 5UX.9C.1 drawing review</title><style>body{font:16px system-ui,sans-serif;background:#eef0f1;color:#182229;margin:24px}main{max-width:1600px;margin:auto}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}figure{margin:0;padding:14px;background:white;border:1px solid #c9d0d4}figcaption{min-height:65px;line-height:1.5}img{width:100%;height:auto}a{color:#185a80}@media(max-width:800px){.grid{grid-template-columns:1fr}}</style><main><h1>DRAFTELM — 5UX.9C.1 drawing review</h1><p>Actual 144 dpi renders of exported PDFs, with corresponding vector SVGs. Click an image for full size. This gallery is representative; complete packages and validation outputs remain local. No manufacturing release or standards conformity is asserted.</p><p><a href="../5ux9c1-manufacturing-drawing-corrections.md">Engineering report</a> · <a href="validation.json">Validation receipt</a> · <a href="review.pdf">12-page representative review PDF</a> · <a href="gallery-pages.json">Original page mapping</a></p><p>The first six pages pair the same logical Custom sheet before and after. CP-002 compares Workshop and Detailed information on the same nominal parts. Package counts: Workshop 11 → 12, Detailed 15 → 17, Custom 16 → 16. The reference retains four explicit intentional internal-front occlusions and zero unintended assembly overlap/visibility findings.</p><div class="grid">${figures}</div></main></html>`);
console.log('Packaged '+records.length+' representative actual PDF/SVG pages; full packages remain at '+root);
