/* Documentation audit only. Runs the existing production build without modifying it. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {chromium, expect} = require(process.env.DRAFTELM_PLAYWRIGHT_MODULE || '@playwright/test');

(async () => {
  const root = process.cwd(), out = path.join(root, 'Docs/ux-5ux8b/live');
  await fs.mkdir(out, {recursive:true});
  const report = {phase:'5UX.8B', date:'2026-11-28', head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(), buildId:(await fs.readFile('.next/BUILD_ID','utf8')).trim(), method:'Interactive Chrome, local request routing to existing .next production HTML/JS/CSS; no server/rebuild; isolated browser contexts; software WebGL.', captures:[], packages:{}, errors:[], consoleErrors:[], networkErrors:[]};
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  report.browser=browser.version();
  let page;
  async function create(width,height,route='/furniture?workspace=unified') {
    const context=await browser.newContext({viewport:{width,height},acceptDownloads:true});
    page=await context.newPage();
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});
    await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;window.__contexts=new Set();HTMLCanvasElement.prototype.getContext=function(type,...args){const c=original.call(this,type,...args);if(c&&['webgl','webgl2','experimental-webgl'].includes(type))window.__contexts.add(c);return c;};});
    await page.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(u.pathname==='/favicon.ico')return r.fulfill({status:204,body:''});
      const file=['/','/furniture'].includes(u.pathname)?path.join(root,'.next/server/app',`${u.pathname==='/'?'index':'furniture'}.${u.searchParams.has('_rsc')?'rsc':'html'}`):u.pathname.startsWith('/_next/static/')?path.join(root,'.next',u.pathname.slice(7)):null;
      try {await r.fulfill({body:await fs.readFile(file),contentType:{'.html':'text/html','.rsc':'text/x-component','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream'});}
      catch(e){report.networkErrors.push({url:u.href,error:String(e)});await r.fulfill({status:404,body:''});}
    });
    await page.goto('http://localhost:4317'+route,{waitUntil:route==='/'?'domcontentloaded':'networkidle'});
    if(route.includes('workspace=unified'))await expect(page.locator('canvas')).toHaveAttribute('data-highlighted-occurrences','["chest/drawer-1/front"]');
    else if(route.startsWith('/furniture'))await expect(page.locator('canvas')).toHaveAttribute('data-highlighted-occurrences',/chest\/drawer-1\/front/);
  }
  async function capture(name) {
    await page.waitForTimeout(300);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const file=page.viewportSize().width+'-'+name;
    await page.screenshot({path:path.join(out,file+'.png')});
    await fs.writeFile(path.join(out,file+'.txt'),await page.locator('body').innerText());
    const metrics=await page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},activeWebGL:[...window.__contexts].filter(c=>!c.isContextLost()).length,canvases:document.querySelectorAll('canvas').length}));
    report.captures.push({name,file:file+'.png',text:file+'.txt',...metrics});
    console.log('Captured '+file);
  }
  const nav=name=>page.getByRole('tablist',{name:'Unified project views',exact:true}).getByRole('tab',{name,exact:true});
  const editor=()=>page.getByRole('region',{name:'Panel manufacturing properties',exact:true});
  const guided=()=>page.getByRole('region',{name:'Guided manufacturing proposal',exact:true}).filter({visible:true});
  const dialog=name=>page.getByRole('dialog',{name,exact:true});
  try {
    await create(1440,900);await capture('main-workspace');
    await page.getByText('Design dimensions & visibility',{exact:true}).click();await capture('construction-inputs');
    await page.getByText('Design dimensions & visibility',{exact:true}).click();
    await page.getByRole('button',{name:'Model tools',exact:true}).click();
    await page.getByLabel('Explosion percent',{exact:true}).fill('55');
    await expect.poll(()=>page.locator('canvas').getAttribute('data-visual-transforms')).not.toBeNull();
    await page.waitForTimeout(1200);await capture('automatic-explosion');
    await page.getByRole('button',{name:'Reset Explosion',exact:true}).click();
    await expect(page.getByLabel('Assembly display state',{exact:true})).toHaveCount(0);
    await page.getByRole('button',{name:'Close model tools',exact:true}).click();
    await nav('Manufacturing').click();await capture('manufacturing-basic');
    await guided().getByRole('button',{name:/^Browse board products/}).click();await capture('board-picker-empty');
    await dialog('Select board product').getByRole('button',{name:'Cancel',exact:true}).click();
    await guided().getByText('Physical references and local orientation',{exact:true}).click();
    await guided().getByRole('button',{name:'Technical references',exact:true}).click();await capture('technical-traceability');
    await dialog('Technical traceability').getByRole('button',{name:'Done',exact:true}).click();
    await editor().getByRole('button',{name:'Advanced',exact:true}).click();await capture('manufacturing-advanced');
    await dialog('Advanced manufacturing settings').getByRole('button',{name:'Done',exact:true}).click();
    await page.getByRole('button',{name:'Open full inspection',exact:true}).click();await capture('bom-full');
    await dialog('Full manufacturing inspection').getByRole('tab',{name:'Schedule',exact:true}).click();await capture('schedule-full');
    await dialog('Full manufacturing inspection').getByRole('tab',{name:'Issues',exact:true}).click();await capture('issues-full');
    await dialog('Full manufacturing inspection').getByRole('button',{name:'Done',exact:true}).click();
    await nav('Drawings review').click();await capture('drawings-custom');
    const drawing=dialog('Drawing review');
    const sheets=()=>drawing.locator('[data-package-sheet]');
    report.packages.custom={sheets:await sheets().count(),labels:await sheets().allTextContents(),svgHashes:[]};
    const [download]=await Promise.all([page.waitForEvent('download',{timeout:120000}),drawing.getByRole('button',{name:/^(Generate|Download) draft PDF$/}).filter({visible:true}).click()]);
    await download.saveAs(path.join(out,'reference-custom-draft.pdf'));
    const {PDFDocument}=require(path.join(root,'node_modules/pdf-lib'));
    const pdf=await PDFDocument.load(await fs.readFile(path.join(out,'reference-custom-draft.pdf')));
    report.packages.custom.pdfPages=pdf.getPageCount();
    // Freeze the original sixteen vector previews as audit hashes, not new fixtures.
    for(let i=0;i<report.packages.custom.sheets;i++){
      await sheets().nth(i).getByRole('button').click();
      const svg=await drawing.getByRole('region',{name:'Interactive vector drawing',exact:true}).locator('svg').evaluate(e=>e.outerHTML);
      report.packages.custom.svgHashes.push({sheet:await sheets().nth(i).getAttribute('data-package-sheet'),sha256:crypto.createHash('sha256').update(svg).digest('hex')});
    }
    await sheets().first().getByRole('button').click();
    await drawing.getByRole('radio',{name:/^Workshop/}).check();await capture('drawings-workshop');
    report.packages.workshop={sheets:await sheets().count(),labels:await sheets().allTextContents()};
    await drawing.getByRole('radio',{name:/^Detailed Engineering/}).check();await capture('drawings-detailed');
    report.packages.detailed={sheets:await sheets().count(),labels:await sheets().allTextContents()};
    await drawing.getByRole('button',{name:'Customise / Advanced',exact:true}).click();await capture('drawing-settings');
    await drawing.getByRole('button',{name:'Inspect in 3D',exact:true}).click();await capture('drawing-linked-model');
    await page.context().close();
    await create(390,844);await capture('main-workspace');
    await nav('Manufacturing').click();await capture('manufacturing-basic');
    await nav('Drawings review').click();await capture('drawings-custom');await page.context().close();
    await create(1440,900,'/furniture?workspace=legacy');await capture('original-workspace');await page.context().close();
    await create(1440,900,'/');await expect(page.getByRole('button',{name:'Engineer my part',exact:true})).toBeVisible();await capture('home-prototype');
    await page.getByRole('textbox').fill('Design a wall bracket for a household tool');await page.getByRole('button',{name:'Engineer my part',exact:true}).click();
    await expect(page.getByText('Your request',{exact:true})).toBeVisible();await capture('home-questionnaire');
    if(report.packages.custom.sheets!==16||report.packages.custom.pdfPages!==16||report.packages.workshop.sheets!==11||report.packages.detailed.sheets!==15)throw new Error('Unexpected reference package counts');
    if(report.captures.some(c=>!c.name.startsWith('home-')&&c.activeWebGL!==1))throw new Error('Unexpected active WebGL context count');
    if(report.errors.length||report.consoleErrors.length||report.networkErrors.length)throw new Error('Runtime errors recorded');
    await fs.rm(path.join(out,'failure.png'),{force:true});await fs.rm(path.join(out,'failure.txt'),{force:true});
    report.result='CAPTURED';
  }catch(e){report.result='INCOMPLETE';report.failure=String(e);if(page&&!page.isClosed()){await page.screenshot({path:path.join(out,'failure.png')});await fs.writeFile(path.join(out,'failure.txt'),await page.locator('body').innerText());}process.exitCode=1;console.error(e);}
  finally{await fs.writeFile(path.join(out,'audit.json'),JSON.stringify(report,null,2));await browser.close();}
})();
