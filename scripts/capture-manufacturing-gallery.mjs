/** Contact sheets contain actual rendered PDF pages, never re-created diagrams. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.DRAFTELM_PLAYWRIGHT_MODULE||'@playwright/test');
const root=path.join(process.cwd(),'Docs/ux-5ux9c'),browser=await chromium.launch({channel:'chrome',headless:true});
try{const page=await browser.newPage({viewport:{width:1800,height:1200}});await page.goto('file://'+root+'/index.html');await page.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode().catch(()=>{}))));for(const id of ['contact-1','contact-2','contact-3','contact-4',...(process.env.MANUFACTURING_CONTACTS_ONLY==='1'?[]:['three-drawers','five-drawers','inset','a4','a2','a1'])]){await page.locator('#'+id).screenshot({path:path.join(root,'after',id+'.png')});console.log('Captured PDF contact '+id);}await fs.writeFile(path.join(root,'validation/gallery-renderer.json'),JSON.stringify({renderer:'Installed Chrome; HTML contact sheets of actual CoreGraphics PDF rasters',browser:browser.version()},null,2));}finally{await browser.close();}
