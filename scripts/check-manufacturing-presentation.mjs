/** Phase 5UX.9C: matched production screenshots and immutable drawing references. */
import assert from 'node:assert/strict';
import {verifyManufacturingPresentation} from './verify-manufacturing-presentation.mjs';
import {verifyCustomerDrawings} from './verify-customer-protection-9c.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

import {PDFDocument,PDFRawStream,decodePDFRawStream,StandardFonts} from 'pdf-lib';

const require=createRequire(import.meta.url),{chromium,expect}=require(process.env.DRAFTELM_PLAYWRIGHT_MODULE||'@playwright/test');
const focused=process.env.DRAFTELM_MANUFACTURING_FOCUSED==='1';
const before=process.env.DRAFTELM_MANUFACTURING_BEFORE==='1',repo=process.cwd(),root=process.env.DRAFTELM_APPLICATION_ROOT||repo,out=path.join(repo,'Docs/ux-5ux9c',focused?'final-focused':before?'before':'after');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={phase:'5UX.9C',before,buildId:(await fs.readFile(path.join(root,'.next/BUILD_ID'),'utf8')).trim(),browser:browser.version(),checks:[],captures:[],packages:{},errors:[],consoleErrors:[],networkErrors:[]};let page;
const pass=s=>{report.checks.push(s);console.log('PASS: '+s);};
async function create(viewport,urlPath="/furniture?workspace=unified"){const context=await browser.newContext({viewport,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;window.__webglContexts=new Set();HTMLCanvasElement.prototype.getContext=function(type,...args){const c=original.call(this,type,...args);if(c&&['webgl','webgl2','experimental-webgl'].includes(type))window.__webglContexts.add(c);return c;};});await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/favicon.ico')return r.fulfill({status:204,body:''});const f=['/','/furniture'].includes(u.pathname)?path.join(root,'.next/server/app',`${u.pathname==='/'?'index':'furniture'}.${u.searchParams.has('_rsc')?'rsc':'html'}`):u.pathname.startsWith('/_next/static/')?path.join(root,'.next',u.pathname.slice(7)):null;try{await r.fulfill({body:await fs.readFile(f),contentType:{'.html':'text/html','.rsc':'text/x-component','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});}catch(e){report.networkErrors.push({url:u.href,error:String(e)});await r.fulfill({status:404,body:''});}});await page.goto('http://localhost:4317'+urlPath,{waitUntil:'networkidle'});await expect(page.locator('canvas')).toHaveAttribute('data-highlighted-occurrences',urlPath.includes('workspace=legacy')?/chest\/drawer-1\/front/:'["chest/drawer-1/front"]',{timeout:30000});await page.locator('canvas').evaluate(e=>e.__shellMount='retained');assert.deepEqual(report.errors,[],'No hydration/page errors on initial load');}
const nav=name=>name==='Drawings'?page.getByRole('button',{name:'Drawings',exact:true}):page.getByRole('tablist',{name:'Unified project views',exact:true}).getByRole('tab',{name,exact:true});
const dialog=name=>!before&&name==='Advanced manufacturing settings'?page.getByRole('dialog').filter({has:page.getByRole('navigation',{name:'Advanced property views',exact:true})}):page.getByRole('dialog',{name,exact:true});
async function done(name){await dialog(name).getByRole('button',{name:'Done',exact:true}).click();await expect(dialog(name)).not.toBeVisible();}
async function settle(){await page.waitForTimeout(300);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
async function shot(name,locator){await settle();const file=page.viewportSize().width+'-'+name+'.png',metrics=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight,webgl:[...window.__webglContexts].filter(c=>!c.isContextLost()).length}));assert(metrics.width<=metrics.vw+1&&metrics.height<=metrics.vh+1,'Document overflow: '+JSON.stringify(metrics));await (locator||page).screenshot({path:path.join(out,file)});report.captures.push({name,file,viewport:page.viewportSize(),...metrics});console.log('Captured '+file);}
async function pdf(name){const [d]=await Promise.all([page.waitForEvent('download'),dialog('Drawing review').getByRole('button',{name:'Download draft PDF',exact:true}).click()]);const file=path.join(out,name+'.pdf');await d.saveAs(file);return PDFDocument.load(await fs.readFile(file));}
function streams(d){return d.getPages().map(p=>{const c=p.node.Contents();return(c?.asArray?c.asArray():[c]).filter(Boolean).map(ref=>{const s=d.context.lookup(ref);return s instanceof PDFRawStream?createHash('sha256').update(decodePDFRawStream(s).decode()).digest('hex'):'';});});}
async function references(){const draw=dialog('Drawing review'),select=draw.getByRole('combobox',{name:'Drawing sheet',exact:true}),svgs={};assert.equal(await select.locator('option').count(),16);for(const id of await select.locator('option').evaluateAll(es=>es.map(e=>e.value))){await select.selectOption(id);svgs[id]=await draw.getByRole('region',{name:'Interactive vector drawing',exact:true}).locator('svg').evaluate(e=>e.outerHTML);}await fs.writeFile(path.join(out,'reference-svgs.json'),JSON.stringify(svgs));const d=await pdf('reference-custom'),decoded=streams(d);assert.equal(d.getPageCount(),16);await fs.writeFile(path.join(out,'reference-pdf-streams.json'),JSON.stringify(decoded));report.packages.custom={sheets:16,svgStrings:16,pdfPages:d.getPageCount(),streams:decoded};for(const [name,key,count]of [['Workshop','workshop',11],['Detailed Engineering','detailed',15]]){if(await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).isVisible())await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).click();await draw.getByRole('radio',{name:new RegExp('^'+name)}).check();assert.equal(await select.locator('option').count(),count);const p=await pdf('reference-'+key);assert.equal(p.getPageCount(),count);const vector=streams(p);await fs.writeFile(path.join(out,key+'-pdf-streams.json'),JSON.stringify(vector));report.packages[key]={sheets:count,pdfPages:p.getPageCount()};}pass('16 exact Custom SVG strings and decoded PDF streams; Workshop 11 / Detailed Engineering 15 PDF streams '+(before?'captured':'reviewed presentation; package counts retained'));}


async function verifyActualVectorParity(){
 const pdf=await PDFDocument.load(await fs.readFile(path.join(out,'reference-browser-first-angle.pdf'))),svgs=JSON.parse(await fs.readFile(path.join(out,'reference-svgs.json'),'utf8'));
 await fs.mkdir(path.join(out,'reference-sheets'),{recursive:true});
 const comparison=await browser.newPage(),probe=await PDFDocument.create(),font=await probe.embedFont(StandardFonts.Helvetica),records=[];
 const key=values=>values.map(n=>Number(n).toFixed(6)).join(',');
 for(const [index,[id,svg]]of Object.entries(svgs).entries()){
  await fs.writeFile(path.join(out,'reference-sheets',id+'.svg'),svg);
  const ink=await comparison.evaluate(value=>{const svg=new DOMParser().parseFromString(value,'text/html').querySelector('svg');return{viewBox:svg.getAttribute('viewBox').split(/\s+/).map(Number),lines:[...svg.querySelectorAll('line')].map(e=>['x1','y1','x2','y2'].map(a=>Number(e.getAttribute(a)))),text:[...svg.querySelectorAll('text')].map(e=>e.textContent)};},svg);
  const page=pdf.getPage(index),contents=page.node.Contents(),raw=(contents.asArray?contents.asArray():[contents]).map(ref=>{const s=pdf.context.lookup(ref);return s instanceof PDFRawStream?new TextDecoder().decode(decodePDFRawStream(s).decode()):'';}).join('\n');
  assert(Math.abs(page.getWidth()-ink.viewBox[2]*72/25.4)<1e-6&&Math.abs(page.getHeight()-ink.viewBox[3]*72/25.4)<1e-6);
  const paths=new Map();for(const m of raw.matchAll(/([-\d.]+) ([-\d.]+) m\s+([-\d.]+) ([-\d.]+) l/g)){const k=key(m.slice(1));paths.set(k,(paths.get(k)||0)+1);}
  for(const [x1,y1,x2,y2]of ink.lines){const k=key([x1*72/25.4,(ink.viewBox[3]-y1)*72/25.4,x2*72/25.4,(ink.viewBox[3]-y2)*72/25.4]);assert((paths.get(k)||0)>0,id+' actual SVG/PDF vector '+k);paths.set(k,paths.get(k)-1);}
  for(const text of ink.text)assert(raw.includes(font.encodeText(text).toString()),id+' actual SVG/PDF text '+text);
  records.push({id,page:index+1,svgLinesMatched:ink.lines.length,svgTextRecordsMatched:ink.text.length,paperMm:ink.viewBox.slice(2)});
 }
 const images=pdf.context.enumerateIndirectObjects().filter(([,v])=>v instanceof PDFRawStream&&v.dict.get(pdf.context.obj('Subtype'))?.toString()==='/Image');assert.equal(images.length,0);assert.equal(records.length,16);await comparison.close();
 await fs.writeFile(path.join(out,'vector-parity.json'),JSON.stringify({method:'Actual same-capture browser SVG line coordinates and encoded text against actual downloaded PDF; vector coordinates compared to six decimal points in PDF pt, source measurements remain exact in independent invariants',records,rasterImages:images.length},null,2));
 pass('Final build: all sixteen actual SVG line/text sets match the same-capture vector PDF, physical sizes and no raster images');
}


try{
if(!before){if(!focused)await verifyCustomerDrawings({create,getPage:()=>page,nav,dialog,done,shot,pass,out,report,expect,references});await verifyManufacturingPresentation({create,getPage:()=>page,nav,dialog,done,shot,pass,out,report,expect,references});if(focused)await verifyActualVectorParity();}else{
for(const viewport of [{width:1590,height:990},{width:1440,height:900},{width:1024,height:768},{width:390,height:844}]){await create(viewport);await nav('Drawings').click();await shot('manufacturing');await dialog('Drawing review').getByRole('tab',{name:'Customer Drawings',exact:true}).click();await shot('customer');await page.context().close();pass(viewport.width+': existing drawing audiences captured');}
await create({width:1590,height:990});await nav('Drawings').click();await references();}
report.result='PASS';assert.deepEqual(report.errors,[]);assert.deepEqual(report.consoleErrors,[]);assert.deepEqual(report.networkErrors,[]);
}catch(e){report.result='FAIL';report.failure=String(e);if(page&&!page.isClosed())await page.screenshot({path:path.join(out,'verification-failure.png')}).catch(()=>{});console.error(e);process.exitCode=1;}finally{await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(report,null,2));await browser.close();}
