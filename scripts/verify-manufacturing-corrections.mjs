import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {PDFDocument} from 'pdf-lib';

export async function verifyManufacturingPresentation(env) {
 const {create,getPage,nav,dialog,shot,pass,out,report,expect}=env;
 for (const viewport of [{width:1590,height:990},{width:1440,height:900},{width:1024,height:768},{width:390,height:844}]) {
  await create(viewport);const p=getPage();await nav('Drawings').click();const draw=dialog('Drawing review'),select=draw.getByRole('combobox',{name:'Drawing sheet',exact:true});
  const svg=()=>draw.getByRole('tabpanel',{name:'Manufacturing Drawings',exact:true}).getByRole('region',{name:'Interactive vector drawing',exact:true}).locator('svg');
  await expect(select.locator('option')).toHaveCount(16);await expect(svg()).toContainText('FIRST-ANGLE');
  const tableTop=await svg().locator('text').evaluateAll(es=>es.find(e=>e.textContent.startsWith('Assembly parts list'))?.getAttribute('y'));
  assert(Number(tableTop)<35,'GA parts list is in the reserved top corner');
  const headings=await svg().locator('text').evaluateAll(es=>es.filter(e=>/^(FRONT|TOP|RIGHT SIDE) \|/.test(e.textContent)).map(e=>({text:e.textContent,x:Number(e.getAttribute('x')),y:Number(e.getAttribute('y'))})));
  const front=headings.find(e=>e.text.startsWith('FRONT')),top=headings.find(e=>e.text.startsWith('TOP')),right=headings.find(e=>e.text.startsWith('RIGHT SIDE'));
  assert(top.y>front.y&&right.x<front.x&&top.x===front.x);assert(front.text.includes('1:20'));
  const stage=draw.getByRole('tabpanel',{name:'Manufacturing Drawings',exact:true}).getByRole('region',{name:'Interactive vector drawing',exact:true}),original=await svg().evaluate(e=>e.outerHTML);
  for(const value of ['25','400']){await draw.getByRole('combobox',{name:'Drawing zoom',exact:true}).selectOption(value);await expect(stage).toHaveAttribute('data-view-scale',String(Number(value)/100));}
  await stage.focus();await p.keyboard.press('w');await expect(stage).toHaveAttribute('data-view-fit','width');await p.keyboard.press('f');await expect(stage).toHaveAttribute('data-view-fit','page');
  await draw.getByRole('combobox',{name:'Drawing zoom',exact:true}).selectOption('200');await stage.focus();const previousX=await stage.getAttribute('data-view-x');await p.keyboard.press('ArrowRight');assert.notEqual(await stage.getAttribute('data-view-x'),previousX);
  const box=await stage.boundingBox(),oldY=await stage.getAttribute('data-view-y');await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await p.mouse.down();await p.mouse.move(box.x+box.width*.5+25,box.y+box.height*.5+25,{steps:4});await p.mouse.up();assert.notEqual(await stage.getAttribute('data-view-y'),oldY);assert.equal(await svg().evaluate(e=>e.outerHTML),original);await stage.focus();await p.keyboard.press('f');
  const ids=await select.locator('option').evaluateAll(es=>es.map(e=>e.value));
  const capturedSVGs={};
  for(const id of viewport.width===1590?ids:['GA-001','MP-001','MS-004']){await select.selectOption(id);await expect(svg()).toContainText('PRELIMINARY - NOT FOR MANUFACTURE');await expect(svg()).toContainText('APPROVAL: Not recorded');await shot('manufacturing-'+id);capturedSVGs[id]=await svg().evaluate(e=>e.outerHTML);}
  if(viewport.width===1590){await fs.writeFile(path.join(out,'reference-svgs.json'),JSON.stringify(capturedSVGs));
   await select.selectOption('GA-001');const [download]=await Promise.all([p.waitForEvent('download'),draw.getByRole('button',{name:'Download draft PDF',exact:true}).click()]);await download.saveAs(path.join(out,'reference-browser-first-angle.pdf'));const pdf=await PDFDocument.load(await fs.readFile(path.join(out,'reference-browser-first-angle.pdf')));assert.equal(pdf.getPageCount(),16);report.manufacturingPDF={pages:pdf.getPageCount(),sizes:pdf.getPages().map(p=>p.getSize())};
   report.manufacturingPackages={custom:16};
   for(const [name,key,count]of [['Workshop','workshop',12],['Detailed Engineering','detailed',17]]){
    if(await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).isVisible())await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).click();
    await draw.getByRole('radio',{name:new RegExp('^'+name)}).check();await expect(select.locator('option')).toHaveCount(count);
    const [d]=await Promise.all([p.waitForEvent('download'),draw.getByRole('button',{name:'Download draft PDF',exact:true}).click()]);await d.saveAs(path.join(out,'reference-browser-'+key+'.pdf'));assert.equal((await PDFDocument.load(await fs.readFile(path.join(out,'reference-browser-'+key+'.pdf')))).getPageCount(),count);report.manufacturingPackages[key]=count;
    const packageSVGs={};
    for(const id of ['GA-001','DS-001','CP-002',key==='workshop'?'WR-001':'ED-001']){await select.selectOption(id);packageSVGs[id]=await svg().evaluate(e=>e.outerHTML);}
    await fs.writeFile(path.join(out,key+'-svgs.json'),JSON.stringify(packageSVGs));
    assert(packageSVGs['CP-002'].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').includes(key==='workshop'?'Use applied material':'Physical occurrences:'));
    await select.selectOption('CP-002'); await shot(key+'-shared-CP-002');
    await select.selectOption('GA-001');
   }

   if(await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).isVisible())await draw.getByRole('button',{name:'Show drawing navigation',exact:true}).click();await draw.getByRole('button',{name:'Customise / Advanced',exact:true}).click();await draw.getByRole('combobox',{name:'Projection convention',exact:true}).selectOption('third-angle');await expect(svg()).toContainText('THIRD-ANGLE');
   const h=await svg().locator('text').evaluateAll(es=>es.filter(e=>/^(FRONT|TOP|RIGHT SIDE) \|/.test(e.textContent)).map(e=>({text:e.textContent,x:Number(e.getAttribute('x')),y:Number(e.getAttribute('y'))})));
   const f=h.find(e=>e.text.startsWith('FRONT')),t=h.find(e=>e.text.startsWith('TOP')),r=h.find(e=>e.text.startsWith('RIGHT SIDE'));assert(t.y<f.y&&r.x>f.x&&t.x===f.x);await shot('third-angle-arrangement');
   pass('Manufacturing: changing projection moves the real named views and printed convention together; sixteen A3 PDF pages downloaded');
  }
  assert.equal(await p.evaluate(()=>[...window.__webglContexts].filter(c=>!c.isContextLost()).length),1);
  pass(viewport.width+': Manufacturing sheet navigation, first-angle actual positions, readable preliminary title block and one WebGL context');await p.context().close();
 }
}
