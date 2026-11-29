/** Phase 5UX.8C.2: matched production screenshots and immutable drawing references. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url),{chromium,expect}=require(process.env.DRAFTELM_PLAYWRIGHT_MODULE||'@playwright/test');
const before=process.env.DRAFTELM_INSPECTOR_BEFORE==='1',root=process.cwd(),out=path.join(root,'Docs/ux-5ux8c2',before?'before':'after');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={phase:'5UX.8C.2',before,buildId:(await fs.readFile('.next/BUILD_ID','utf8')).trim(),browser:browser.version(),checks:[],captures:[],packages:{},errors:[],consoleErrors:[],networkErrors:[]};let page;
const pass=s=>{report.checks.push(s);console.log('PASS: '+s);};
async function create(viewport,urlPath="/furniture?workspace=unified"){const context=await browser.newContext({viewport,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;window.__webglContexts=new Set();HTMLCanvasElement.prototype.getContext=function(type,...args){const c=original.call(this,type,...args);if(c&&['webgl','webgl2','experimental-webgl'].includes(type))window.__webglContexts.add(c);return c;};});await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/favicon.ico')return r.fulfill({status:204,body:''});const f=['/','/furniture'].includes(u.pathname)?path.join(root,'.next/server/app',`${u.pathname==='/'?'index':'furniture'}.${u.searchParams.has('_rsc')?'rsc':'html'}`):u.pathname.startsWith('/_next/static/')?path.join(root,'.next',u.pathname.slice(7)):null;try{await r.fulfill({body:await fs.readFile(f),contentType:{'.html':'text/html','.rsc':'text/x-component','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});}catch(e){report.networkErrors.push({url:u.href,error:String(e)});await r.fulfill({status:404,body:''});}});await page.goto('http://localhost:4317'+urlPath,{waitUntil:'networkidle'});await expect(page.locator('canvas')).toHaveAttribute('data-highlighted-occurrences',urlPath.includes('workspace=legacy')?/chest\/drawer-1\/front/:'["chest/drawer-1/front"]');await page.locator('canvas').evaluate(e=>e.__shellMount='retained');}
const nav=name=>name==='Drawings'?page.getByRole('button',{name:'Drawings',exact:true}):page.getByRole('tablist',{name:'Unified project views',exact:true}).getByRole('tab',{name,exact:true});
const dialog=name=>page.getByRole('dialog',{name,exact:true});
try {
report.interactionTasks=[];
for(const task of ['material','edging']){
 await create({width:1440,height:900});await nav('Manufacturing').click();const guided=page.getByRole('region',{name:'Guided manufacturing proposal',exact:true});const steps=[];
 async function click(label,loc){await loc.click();steps.push(label);}
 if(task==='material'){
 if(before){await click('Board material category',guided.getByRole('button',{name:/^Board material/}));await click('Expand provisional description',guided.getByText('Use a provisional description instead',{exact:true}));}else{await click('Material category',guided.getByRole('tab',{name:'Material',exact:true}));}
 await guided.getByRole('textbox',{name:'Provisional material description',exact:true}).fill('SYNTHETIC measured material');steps.push('Enter material description');
 }else{
 if(before){await click('Edge banding category',guided.getByRole('button',{name:/^Edge banding/}));await click('Navigate to physical diagram',guided.getByRole('button',{name:'Physical face, edge diagram & scope',exact:true}));}else{await click('Edging category',guided.getByRole('tab',{name:'Edging',exact:true}));}
 await click('Select physical left edge',guided.getByRole('button',{name:'Left edge',exact:true}));
 await click('Propose no treatment',guided.getByRole('button',{name:'No treatment',exact:true}));
 }
 await click('Narrow to selected front',(before?guided.getByRole('region',{name:'Proposal scope',exact:true}):guided).getByRole('button',{name:'Selected front only',exact:true}));
 await click('Review changes',guided.getByRole('region',{name:'Manufacturing edit actions',exact:true}).getByRole('button',{name:'Review changes',exact:true}));
 await click('Confirm exact fields and scope',dialog('Review changes').getByRole('checkbox',{name:'Confirm guided proposal scope and fields',exact:true}));
 await click('Apply to project',dialog('Review changes').getByRole('button',{name:'Apply to project',exact:true}));
 report.interactionTasks.push({task,start:'Manufacturing, selected Drawer 1 front, Material active, role scope 4',steps,actions:steps.length});pass(task+': '+steps.length+' observed actions');await page.context().close();
}
report.result='PASS';
}catch(e){report.result='FAIL';report.failure=String(e);console.error(e);process.exitCode=1;}finally{await fs.writeFile(path.join(out,'task-measurements.json'),JSON.stringify(report,null,2));await browser.close();}
