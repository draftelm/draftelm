import test from 'node:test';
import assert from 'node:assert/strict';
import { samePhysicalScope, distinctScopeChoices } from '../src/components/furniture/scopeChoices';
import { createDemoChestSpecification, generateFurniture } from '../src/furniture';
import { manufacturingNavigationGroups, createPanelManufacturingDocument, panelPropertyDraft, reviewPanelFields, applyReviewedPanelFields } from '../src/manufacturing';

test('scope equivalence compares physical identity sets regardless of order or repeated IDs',()=>{
 assert(samePhysicalScope(['a','b'],['b','a']));assert(samePhysicalScope(['a','a'],['a']));assert(samePhysicalScope([],[]));
});
test('equal counts, shared prefixes and mirrored roles never imply the same scope',()=>{
 assert(!samePhysicalScope(['left'],['right']));assert(!samePhysicalScope(['drawer-1'],['drawer-10']));assert(!samePhysicalScope(['a','b'],['a','c']));assert(!samePhysicalScope([],['a']));
});
test('deduplication retains the first label and exact arrays without modifying active targets',()=>{
 const active=['other'],a={label:'Selected panel only',componentIds:['back']},b={label:'All 1 back panels',componentIds:['back']},c={label:'Other',componentIds:active},choices=[a,b,c],before=JSON.stringify(choices);
 const result=distinctScopeChoices(choices);assert.deepEqual(result,[a,c]);assert.equal(result[0],a);assert.deepEqual(active,['other']);assert.equal(JSON.stringify(choices),before);
});
test('empty choices remain empty and identical empty candidate sets do not invent a selection',()=>{
 assert.deepEqual(distinctScopeChoices([]),[]);assert.deepEqual(distinctScopeChoices([{label:'first',componentIds:[]},{label:'second',componentIds:[]}]),[{label:'first',componentIds:[]}]);
});
for(const count of [1,4,5])test(`${count} drawers: back/front/carcass/box scope choices use actual dynamic role membership`,()=>{
 const spec=createDemoChestSpecification();spec.drawerCount=count;if(count>4)spec.dimensions.height=200*count+50;const source=generateFurniture(spec),groups=manufacturingNavigationGroups(source),snapshot=JSON.stringify(groups);
 for(const group of groups)for(const role of group.roles){const id=role.componentIds[0],choices=distinctScopeChoices([{label:'Selected',componentIds:[id]},{label:'Role',componentIds:role.componentIds}]);assert.equal(choices.length,new Set(role.componentIds).size===1?1:2);assert.deepEqual(choices[0].componentIds,[id]);if(choices[1])assert.deepEqual(choices[1].componentIds,role.componentIds);}
 const roles=groups.flatMap(g=>g.roles);assert.equal(roles.find(r=>r.id==='back')!.componentIds.length,1);assert.equal(roles.find(r=>r.id==='drawer-fronts')!.componentIds.length,count);assert.equal(roles.find(r=>r.id==='carcass-sides')!.componentIds.length,2);assert.equal(roles.find(r=>r.id==='box-sides')!.componentIds.length,2*count);assert.equal(roles.find(r=>r.id==='box-bottoms')!.componentIds.length,count);assert.equal(JSON.stringify(groups),snapshot);
});
test('a deduplicated selected choice still requires reviewed consent and cannot apply to the other fronts',()=>{
 const source=generateFurniture(createDemoChestSpecification()),document=createPanelManufacturingDocument(source),fronts=manufacturingNavigationGroups(source).find(g=>g.id==='drawer-fronts')!,id=fronts.componentIds[0],draft=panelPropertyDraft(document.panels.find(p=>p.componentId===id)!);draft.grain='non-directional';const choices=distinctScopeChoices([{label:'Selected',componentIds:[id]},{label:'All',componentIds:fronts.componentIds}]),proposal={referenceId:id,componentIds:[...choices[0].componentIds],fields:['grain'] as const,draft},catalogue={schemaVersion:1 as const,id:'test',entries:[]};
 const mutableProposal={...proposal,fields:[...proposal.fields]},review=reviewPanelFields(document,source,mutableProposal,catalogue,false);assert.throws(()=>applyReviewedPanelFields(document,source,mutableProposal,catalogue,review,false,false));const applied=applyReviewedPanelFields(document,source,mutableProposal,catalogue,review,true,false);for(const panel of applied.panels)if(panel.componentId!==id)assert.deepEqual(panel,document.panels.find(p=>p.componentId===panel.componentId));assert.equal(applied.panels.find(p=>p.componentId===id)!.grain.status,'provisional');
});
