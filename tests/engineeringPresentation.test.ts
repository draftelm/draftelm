import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelManufacturingDocument, resolvePanelManufacturing, manufacturingFingerprint } from "../src/manufacturing";
import { generateDrawingDocument, getDrawingProfile, plotSheet } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { configurationText, isSerializedReference, orientationText, referenceSummary, reviewText } from "../src/components/presentation/engineeringText";

test("canonical source and variant identities are summarized without modifying exact engineering bytes",()=>{
 const source=generateFurniture(createDemoChestSpecification()),properties=createPanelManufacturingDocument(source),plan=resolvePanelManufacturing(source,properties),before=manufacturingFingerprint({source,properties,plan});
 assert(isSerializedReference(source.specificationRevision));assert(plan.variants.every(v=>isSerializedReference(v.id)));
 for(const value of [source.specificationRevision,...plan.variants.map(v=>v.id)]){assert(!referenceSummary(value).includes('{'));assert(value.length>100);}
 assert.equal(referenceSummary('chest/drawer-4/bottom'),'chest/drawer-4/bottom');assert.equal(manufacturingFingerprint({source,properties,plan}),before);
});
test("configuration text uses supported source fields; unknown, malformed and non-mm snapshots do not invent defaults",()=>{
 const s=createDemoChestSpecification();s.dimensions={width:1100,height:1000,depth:550};s.drawerCount=3;const source=generateFurniture(s);
 assert.equal(configurationText(source.specificationRevision),'Drawer chest · 1100 × 1000 × 550 mm · 3 drawers');
 for(const value of ['bad JSON','{}','{"parameters":{"family":"other","units":"mm"}}','{"parameters":{"family":"drawer-chest","units":"inch","dimensions":{"width":900,"height":850,"depth":500},"drawerCount":4}}'])assert.match(configurationText(value),/unavailable/);
});
test("physical and stock orientation summaries preserve signed axes and explicit reversal permissions",()=>{
 const source=generateFurniture(createDemoChestSpecification()),props=createPanelManufacturingDocument(source);for(const p of props.panels){const text=orientationText(p.orientation);for(const [label,a]of [['U',p.orientation.u],['V',p.orientation.v],['T',p.orientation.normal]] as const)assert(text.includes(`${label} ${a.sign===1?'+':'−'}${a.axis.toUpperCase()}`));assert(!text.includes('{'));}
 assert.match(orientationText({kind:'directional',along:'v',reversalAllowed:false}),/physical V.*not permitted/);assert.match(orientationText({kind:'directional',along:'u',reversalAllowed:true}),/physical U.*reversal permitted/);assert.equal(orientationText({kind:'non-directional'}),'Non-directional stock');
});
test("review text distinguishes unknown, explicit none, supplied constraints and retained structured values without JSON",()=>{
 assert.match(reviewText({status:'unassigned',reason:'Unknown'}),/Not specified/);assert.match(reviewText({status:'provisional',value:{kind:'none'}}),/Explicit none/);assert.match(reviewText({status:'verified',value:{kind:'directional',along:'u',reversalAllowed:false}}),/physical U.*not permitted.*supplied verification/);assert.match(reviewText({unimplemented:'retained'}),/technical details/);
});
test("all 16 reference drawing sheets print human text, retain 29/87/26, and exclude unverified hardware purchasing",()=>{
 const source=generateFurniture(createDemoChestSpecification()),properties=createPanelManufacturingDocument(source),profile=manufacturingWorkflowProfile(getDrawingProfile()),d=generateDrawingDocument(source,profile,undefined,{properties,requestedPanelIds:['chest/drawer-1/front'],syntheticExample:false}).document!;assert.equal(d.sheets.length,16);
 const strings=d.sheets.flatMap(s=>plotSheet(d,s).filter(e=>e.kind==='text').map(e=>e.kind==='text'?e.text:''));assert(!strings.some(s=>/[{\[]\s*"[^"\n]+"\s*:/.test(s)));assert(!strings.includes(source.specificationRevision));assert.equal(d.reconciliation.panelQuantity,29);assert.equal(d.componentDimensionCoverage.displayedDimensionIds.length,87);assert.equal(d.functionalDimensionCoverage.displayedRequestIds.length,26);assert.equal(d.manufacturingReady,false);assert(d.hardware.allowances.every(h=>h.purchasingQuantity===0));
});
