/** Phase 5UX.8C.3: matched production screenshots and immutable drawing references. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';



const require=createRequire(import.meta.url),{chromium,expect}=require(process.env.DRAFTELM_PLAYWRIGHT_MODULE||'@playwright/test');
const before=process.env.DRAFTELM_ADVANCED_BEFORE==='1',repo=process.cwd(),root=process.env.DRAFTELM_APPLICATION_ROOT||repo,out=path.join(repo,'Docs/ux-5ux8c3',before?'before':'after');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={phase:'5UX.8C.3',before,buildId:(await fs.readFile(path.join(root,'.next/BUILD_ID'),'utf8')).trim(),browser:browser.version(),checks:[],captures:[],packages:{},errors:[],consoleErrors:[],networkErrors:[]};let page;
const pass=s=>{report.checks.push(s);console.log('PASS: '+s);};
async function create(viewport,urlPath="/furniture?workspace=unified"){const context=await browser.newContext({viewport,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;window.__webglContexts=new Set();HTMLCanvasElement.prototype.getContext=function(type,...args){const c=original.call(this,type,...args);if(c&&['webgl','webgl2','experimental-webgl'].includes(type))window.__webglContexts.add(c);return c;};});await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/favicon.ico')return r.fulfill({status:204,body:''});const f=['/','/furniture'].includes(u.pathname)?path.join(root,'.next/server/app',`${u.pathname==='/'?'index':'furniture'}.${u.searchParams.has('_rsc')?'rsc':'html'}`):u.pathname.startsWith('/_next/static/')?path.join(root,'.next',u.pathname.slice(7)):null;try{await r.fulfill({body:await fs.readFile(f),contentType:{'.html':'text/html','.rsc':'text/x-component','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});}catch(e){report.networkErrors.push({url:u.href,error:String(e)});await r.fulfill({status:404,body:''});}});await page.goto('http://localhost:4317'+urlPath,{waitUntil:'networkidle'});await expect(page.locator('canvas')).toHaveAttribute('data-highlighted-occurrences',urlPath.includes('workspace=legacy')?/chest\/drawer-1\/front/:'["chest/drawer-1/front"]');await page.locator('canvas').evaluate(e=>e.__shellMount='retained');}
const nav=name=>name==='Drawings'?page.getByRole('button',{name:'Drawings',exact:true}):page.getByRole('tablist',{name:'Unified project views',exact:true}).getByRole('tab',{name,exact:true});
const dialog=name=>!before&&name==='Advanced manufacturing settings'?page.getByRole('dialog').filter({has:page.getByRole('navigation',{name:'Advanced property views',exact:true})}):page.getByRole('dialog',{name,exact:true});
try{
report.measurements=[];
for(const task of ['material-library-grade','grain-matching','inspect-ten-fields']){
 await create({width:1440,height:900});await nav('Manufacturing').click();const g=page.getByRole('region',{name:'Guided manufacturing proposal',exact:true}),steps=[];let scrollDistance=0;
 async function action(label,loc){await loc.click();steps.push(label);}
 async function locate(loc){const beforeScroll=await page.evaluate(()=>[...document.querySelectorAll('*')].reduce((sum,e)=>sum+e.scrollTop+e.scrollLeft,0));await loc.scrollIntoViewIfNeeded();const afterScroll=await page.evaluate(()=>[...document.querySelectorAll('*')].reduce((sum,e)=>sum+e.scrollTop+e.scrollLeft,0));scrollDistance+=Math.abs(afterScroll-beforeScroll);}
 if(task==='inspect-ten-fields'){
  await action('Open full inspection',page.getByRole('button',{name:'BOM / inspection',exact:true}));const full=dialog('Full manufacturing inspection');
  if(before){await action('Schedule',full.getByRole('tab',{name:'Schedule',exact:true}));scrollDistance=await full.locator('.inspection-scroll').evaluate(e=>{const delta=e.scrollWidth-e.clientWidth;e.scrollLeft=delta;return delta;});}
  else{await action('Selected component details',full.getByRole('button',{name:'Selected component details',exact:true}));await expect(full.locator('[data-inspection-detail-field]')).toHaveCount(10);scrollDistance=await full.locator('.inspection-ten-fields').evaluate(e=>Math.max(0,e.scrollWidth-e.clientWidth));}
 }else{
  await action(task==='grain-matching'?'Grain category':'Material category',g.getByRole('tab',{name:task==='grain-matching'?'Grain':'Material',exact:true}));await action('Advanced property access',g.getByRole('button',{name:/^Advanced editor/}));
  if(task==='material-library-grade'){
   const button=before?dialog('Advanced manufacturing settings').getByText('Create a reusable material proposal',{exact:true}):dialog('Advanced manufacturing settings').getByRole('button',{name:'Create a reusable material proposal',exact:true});await locate(button);await action('Open reusable definition',button);
   if(before){const extra=dialog('Advanced manufacturing settings').getByText('Optional grade, appearance and supplier references',{exact:true}).filter({visible:true});await locate(extra);await action('Expand optional supplied fields',extra);}
   const input=(before?dialog('Advanced manufacturing settings'):dialog('Create reusable library proposal')).getByRole('textbox',{name:'Material library grade',exact:true});await locate(input);await input.fill('SYNTHETIC supplied grade');steps.push('Enter supplied grade (uncommitted)');
  }else{
   if(before){const extra=dialog('Advanced manufacturing settings').getByText('Explicit grain matching requirement',{exact:true});await locate(extra);await action('Expand grain matching',extra);}
   const input=dialog('Advanced manufacturing settings').getByRole('combobox',{name:'Grain matching state',exact:true});await locate(input);await input.selectOption('independent');steps.push('Stage independent matching (not applied)');
  }
 }
 report.measurements.push({task,actions:steps.length,steps,scrollDistance,scrollMeaning:task==='inspect-ten-fields'?'Horizontal table traversal needed to read all ten fields':'Absolute sum of scroll changes needed to locate the recorded controls; no timing claim'});pass(task+': '+steps.length+' actions / '+scrollDistance+' px');await page.context().close();
}
report.result='PASS';
}catch(e){report.result='FAIL';report.failure=String(e);console.error(e);process.exitCode=1;}finally{await fs.writeFile(path.join(out,'measurements.json'),JSON.stringify(report,null,2));await browser.close();}
