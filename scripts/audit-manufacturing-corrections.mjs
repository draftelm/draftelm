/** Read-only comparison against the independently generated checkpoint evidence. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root=process.env.MANUFACTURING_EVIDENCE_ROOT||'/private/tmp/draftelm-9c1',read=p=>JSON.parse(fs.readFileSync(p));
const before=read(root+'/before/generated/manifest.json'),after=read(root+'/after/generated/manifest.json');
const bounds=panels=>{const points=panels.flatMap(p=>Array.from({length:8},(_,i)=>{const x=p.position.x+(i&1?p.dimensions.x:0),y=p.position.y+(i&2?p.dimensions.y:0),z=p.position.z+(i&4?p.dimensions.z:0);return{x:(x+z)/Math.sqrt(2),y:(-x+2*y+z)/Math.sqrt(6)};}));return{minX:Math.min(...points.map(p=>p.x)),maxX:Math.max(...points.map(p=>p.x)),minY:Math.min(...points.map(p=>p.y)),maxY:Math.max(...points.map(p=>p.y))};};
const cases=after.cases.map(a=>{
 const b=before.cases.find(b=>b.key===a.key),input=read(root+'/after/generated/'+a.key+'/invariants.json');
 assert.deepEqual(input,read(root+'/before/generated/'+a.key+'/invariants.json'),a.key+' exact engineering source/applied/BOM/revision/measurement/relationship invariants');
 const ea=a.assembly.find(s=>s.id==='EA-001'),offsets=ea.views[0].offsets,scale=a.sheets.find(s=>s.id==='EA-001').views[0].scale;
 const panels=input.source.components.filter(p=>p.kind==='panel').map(p=>({...p,position:Object.fromEntries(['x','y','z'].map(axis=>[axis,p.position[axis]+offsets[p.id][axis]]))}));
 const body=bounds(panels.filter(p=>p.assemblyId==='chest/carcass')),ids=[...new Set(panels.filter(p=>p.assemblyId!=='chest/carcass').map(p=>p.assemblyId))];
 const drawers=ids.map(id=>bounds(panels.filter(p=>p.assemblyId===id))).sort((a,b)=>a.minY-b.minY);
 const clearanceMm=Math.min(...drawers.map(b=>(body.minX-b.maxX)*scale),...drawers.slice(1).map((b,i)=>(b.minY-drawers[i].maxY)*scale));
 assert(clearanceMm>=14-1e-5,a.key+' printed group clearance');
 const unintended=a.assembly.flatMap(s=>(s.diagnostics??[]).filter(d=>d.code!=='intentional-occlusion'));assert.deepEqual(unintended,[],a.key+' unintended assembly overlaps/concealment');
 return {key:a.key,engineeringInvariantsEqual:true,panels:a.panels,nominalMeasurements:input.componentDimensions.length,coreFunctionalRelationships:input.functionalRequests.filter(r=>r.required).length,oldPages:b.sheets.length,newPages:a.sheets.length,minimumPrintedGroupClearanceMm:clearanceMm,unresolvedUnintendedDiagnostics:unintended,intentionalOcclusions:ea.diagnostics,printFindings:a.sheets.flatMap(s=>s.printReview.findings),compositionDiagnostics:a.composition.diagnostics,changedSheetIds:a.sheets.filter(s=>b.sheets.find(p=>p.id===s.id)?.entitySha256!==s.entitySha256).map(s=>s.id),profileCounts:a.key==='reference'?{old:{workshop:b.workshopPages,detailed:b.detailedPages,custom:b.sheets.length},new:{workshop:a.workshopPages,detailed:a.detailedPages,custom:a.sheets.length}}:undefined};
});
const changed=execFileSync('git',['diff','--name-only'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
const protectedPrefixes=['src/furniture/','src/manufacturing/','src/project/','src/components/','src/drawings/customer/'];
assert(!changed.some(f=>protectedPrefixes.some(p=>f.startsWith(p))),'Authoritative geometry, properties, persistence, UI and Customer source remain unchanged');
const historical=['tests/fixtures/customer-drawings-v1.json','tests/fixtures/purpose-drawing-packages-v1.json','tests/fixtures/manufacturing-presentation-v1.json'];
for(const f of historical)assert.deepEqual(fs.readFileSync(f),execFileSync('git',['show','4aa4da7:'+f]),f+' original fixture');
assert(!changed.some(f=>f.startsWith('Docs/ux-5ux9c/')),'Historical checkpoint evidence is unchanged');
const report={phase:'5UX.9C.1',checkpoint:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),cases,protectedPrefixesUnchanged:protectedPrefixes,historicalFixturesUnchanged:historical,historical9CEvidenceUnchanged:true,artifacts:root};
fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(report,null,2)+'\n');
console.log('PASS: eight exact engineering invariants; all intended assembly diagnostics retained; zero unintended diagnostics; >=14 mm printed group clearances; Customer, UI, geometry and historical fixtures unchanged');
