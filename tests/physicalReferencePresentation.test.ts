import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoChestSpecification, generateFurniture } from '../src/furniture';
import { createPanelManufacturingDocument, createPanelTopology, panelFaceView } from '../src/manufacturing';
import type { FaceKey, PanelViewRotation } from '../src/manufacturing';
import { physicalReferenceRows, allPhysicalReferencesText, faceRoleText } from '../src/components/furniture/physicalReferencePresentation';
const source=generateFurniture(createDemoChestSpecification()),document=createPanelManufacturingDocument(source),panels=source.components.filter(p=>p.kind==='panel');
test('traceability rows retain all seven actual occurrence, face and edge IDs',()=>{
 const panel=panels[0],topology=createPanelTopology(panel,document.panels.find(p=>p.componentId===panel.id)!.orientation),rows=physicalReferenceRows(topology,'a',0);
 assert.equal(rows.length,7);assert.deepEqual(new Set(rows.map(r=>r.value)),new Set([topology.componentId,...topology.faces.map(f=>f.id),...topology.edges.map(e=>e.id)]));assert.equal(new Set(rows.map(r=>r.label)).size,7);
});
test('29 panels, both faces and every rotation label the actual displayed physical edge',()=>{
 for(const panel of panels){const topology=createPanelTopology(panel,document.panels.find(p=>p.componentId===panel.id)!.orientation);for(const face of ['a','b'] as FaceKey[])for(const rotation of [0,90,180,270] as PanelViewRotation[]){const view=panelFaceView(topology,face,rotation),rows=physicalReferenceRows(topology,face,rotation);for(const [side,edge]of Object.entries(view.sides)){const row=rows.find(r=>r.label===side[0].toUpperCase()+side.slice(1)+' edge')!;assert.equal(row.value,edge.id);assert(row.detail.includes(edge.lengthMm+' mm'));}assert.equal(rows.find(r=>r.detail==='Displayed face')!.value,view.faceId);}}
});
test('mirrored and swapped signed frames keep canonical IDs and use existing face-view semantics',()=>{
 const panel=panels.find(p=>p.id==='chest/carcass/right')!,original=document.panels.find(p=>p.componentId===panel.id)!.orientation;
 for(const orientation of [{u:{...original.u,sign:-1 as const},v:original.v,normal:{...original.normal,sign:-1 as const}},{u:original.v,v:original.u,normal:original.normal}]){const topology=createPanelTopology(panel,orientation),before=JSON.stringify(topology);for(const face of ['a','b'] as FaceKey[])for(const rotation of [0,90,180,270] as PanelViewRotation[]){const view=panelFaceView(topology,face,rotation),rows=physicalReferenceRows(topology,face,rotation);for(const [side,e]of Object.entries(view.sides))assert.equal(rows.find(r=>r.label===side[0].toUpperCase()+side.slice(1)+' edge')!.value,e.id);}assert.equal(JSON.stringify(topology),before);}
});
test('Copy all retains every full percent-encoded ID, including very long and Unicode source values',()=>{
 const panel={...panels[0],id:'SYNTHETIC / % / Å / '+ 'source-'.repeat(150)},topology=createPanelTopology(panel),rows=physicalReferenceRows(topology,'b',270),text=allPhysicalReferencesText(rows);assert.equal(text,rows.map(r=>`${r.label}: ${r.value}`).join('\n'));for(const row of rows)assert(text.includes(row.value));assert(text.includes('%25'));assert(text.includes('%C3%85'));assert(!text.includes('…'));assert.equal(rows[0].value,panel.id);
});
test('presentation and clipboard formatting do not mutate source geometry, properties or topology',()=>{
 const before=JSON.stringify({source,document});for(const panel of panels){const topology=createPanelTopology(panel),snapshot=JSON.stringify(topology);allPhysicalReferencesText(physicalReferenceRows(topology,'b',90));assert.equal(JSON.stringify(topology),snapshot);}assert.equal(JSON.stringify({source,document}),before);
});
test('good-face summaries preserve unknown and explicit appearance decisions without implying approval',()=>{
 assert.equal(faceRoleText(''),'Not specified');assert.match(faceRoleText('decorative'),/visible in use/);assert.match(faceRoleText('reverse-visible'),/Reverse, visible/);assert.match(faceRoleText('ordinary'),/No appearance/);assert.equal(faceRoleText('retained custom role'),'retained custom role');
});
