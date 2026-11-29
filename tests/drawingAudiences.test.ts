import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { applyPanelPropertyDraft, catalogueDefinitionFromDraft, catalogueReference, createPanelManufacturingDocument, manufacturingFingerprint, panelPropertyDraft, stageCataloguePreset } from "../src/manufacturing";
import type { CatalogueEntry } from "../src/manufacturing";
import { drawingSourceBinding, drawingSourceIsCurrent } from "../src/drawings/audiences";
import { generateDrawingDocument, getDrawingProfile } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { packageManufacturingInput, selectDrawingPackage } from "../src/drawings/outputPackages";
import { createProjectFile, parseProjectFile, serializeProjectFile } from "../src/project/projectFile";
import type { ProjectContent } from "../src/project/projectFile";
const id="chest/drawer-1/front";
function fixture(){const specification=createDemoChestSpecification(),source=generateFurniture(specification),applied=createPanelManufacturingDocument(source);return {specification,source,applied};}
test("drawing audience source binds the same applied revision without geometry or presentation stores",()=>{
  const f=fixture(),before=manufacturingFingerprint(f),binding=drawingSourceBinding(f.source,f.applied);
  assert.equal(binding.schemaVersion,1);assert.equal(binding.engineeringRevision,f.source.specificationRevision);assert.equal(binding.appliedFingerprint,manufacturingFingerprint(f.applied));assert(drawingSourceIsCurrent(binding,f.source,f.applied));
  for(const field of ["audience","profile","sheets","drafts","components","camera","manufacturingReady"])assert(!(field in binding));assert.equal(manufacturingFingerprint(f),before);
});
test("pending properties cannot enter a captured applied drawing source; explicit Apply invalidates it",()=>{
  const f=fixture(),record=f.applied.panels.find(p=>p.componentId===id)!,draft=panelPropertyDraft(record),binding=drawingSourceBinding(f.source,f.applied);
  draft.materialDescription="SYNTHETIC pending audience test";assert(drawingSourceIsCurrent(binding,f.source,f.applied));assert(!binding.appliedFingerprint.includes(draft.materialDescription));
  const next=applyPanelPropertyDraft(f.applied,f.source,[id],draft);assert(!drawingSourceIsCurrent(binding,f.source,next));assert(drawingSourceIsCurrent(drawingSourceBinding(f.source,next),f.source,next));assert.equal(next.manufacturingReady,false);
});
test("audience source rejects invalid geometry and altered physical snapshots even with an unchanged revision string",()=>{
  const f=fixture(),binding=drawingSourceBinding(f.source,f.applied),changed=structuredClone(f.source);const panel=changed.components.find(p=>p.kind==="panel")!;if(panel.kind!=="panel")throw Error();panel.dimensions.x+=1;
  assert(!drawingSourceIsCurrent(binding,changed,f.applied));assert.throws(()=>drawingSourceBinding(changed,f.applied));assert.throws(()=>drawingSourceBinding({...f.source,geometryValid:false},f.applied));
});
test("changed source evidence invalidates the shared drawing source without inventing approval",()=>{
  const f=fixture(),binding=drawingSourceBinding(f.source,f.applied),changed={...f.source,issues:[...f.source.issues,{code:"SYNTHETIC-review",severity:"info" as const,message:"SYNTHETIC extra review evidence"}]};
  assert(!drawingSourceIsCurrent(binding,changed,f.applied));const next=drawingSourceBinding(changed,f.applied);assert.notEqual(next.sourceEvidenceFingerprint,binding.sourceEvidenceFingerprint);assert.equal(next.appliedFingerprint,binding.appliedFingerprint);assert.equal(changed.manufacturingReady,false);
});
test("source binding rejects unsupported versions and unexpected fields rather than guessing a migration",()=>{
  const f=fixture(),binding=drawingSourceBinding(f.source,f.applied);assert(!drawingSourceIsCurrent({...binding,schemaVersion:2} as unknown as typeof binding,f.source,f.applied));assert(!drawingSourceIsCurrent({...binding,audience:"customer"} as typeof binding,f.source,f.applied));
});
test("exact applied catalogue version pins participate in drawing source identity",()=>{
  const f=fixture(),record=f.applied.panels.find(p=>p.componentId===id)!,draft=panelPropertyDraft(record),panel=f.source.components.find(p=>p.id===id)!;if(panel.kind!=="panel")throw Error();
  const entry:CatalogueEntry={id:"synthetic-audience-material",name:"SYNTHETIC audience material",version:1,kind:"material",owner:{kind:"project",id:"synthetic-test"},syntheticExample:true,specification:{status:"provisional",value:catalogueDefinitionFromDraft("material",draft,record,panel.thickness,"a","u-min"),reason:"SYNTHETIC test; not a supplier or manufacturing approval"}};
  const apply=(e:CatalogueEntry)=>applyPanelPropertyDraft(f.applied,f.source,[id],stageCataloguePreset(draft,catalogueReference("synthetic-library",e),{kind:"material"}),true);
  const one=apply(entry),binding=drawingSourceBinding(f.source,one),two=apply({...entry,version:2});assert.equal(binding.cataloguePinFingerprints.length,1);assert(!drawingSourceIsCurrent(binding,f.source,two));const next=drawingSourceBinding(f.source,two);assert.notDeepEqual(next.cataloguePinFingerprints,binding.cataloguePinFingerprints);binding.cataloguePinFingerprints.push("SYNTHETIC tamper");assert.equal(drawingSourceBinding(f.source,one).cataloguePinFingerprints.length,1);
});
for(const [purpose,count]of [["custom",16],["workshop",12],["detailed",17]] as const)test(`${purpose}: audience provenance agrees with the unchanged generated manufacturing document`,()=>{
  const f=fixture(),binding=drawingSourceBinding(f.source,f.applied),profile=selectDrawingPackage(manufacturingWorkflowProfile(getDrawingProfile()),purpose),input={properties:f.applied,requestedPanelIds:[id],syntheticExample:false};
  const document=generateDrawingDocument(f.source,profile,undefined,packageManufacturingInput(profile,input)).document!;assert(document);assert.equal(document.sheets.length,count);assert.equal(document.specificationRevision,binding.engineeringRevision);assert.equal(manufacturingFingerprint(document.manufacturing!.properties),binding.appliedFingerprint);assert.equal(document.manufacturingReady,false);assert(document.hardware.allowances.every(h=>h.purchasingQuantity===0));
});
test("existing schema-v1 files retain manufacturing settings and reject audience keys added to their strict shape",()=>{
  const f=fixture(),content:ProjectContent={identity:{id:"SYNTHETIC-audience-project",name:"SYNTHETIC audience project"},specification:f.specification,manufacturing:{properties:f.applied,catalogue:{schemaVersion:1,id:"synthetic",entries:[]},beforeExample:null,syntheticExample:false,panelViews:{},drawing:{profile:manufacturingWorkflowProfile(getDrawingProfile()),baseProfileId:"furniture-workshop"},mode:"basic",area:"drawings"},presentation:{workspace:"manufacturing",selectedIds:[id],activeId:id},recovery:null};
  const raw=serializeProjectFile(createProjectFile(content,1)),restored=parseProjectFile(raw);assert.equal(restored.file.schemaVersion,1);assert.deepEqual(restored.file.manufacturing.drawing,content.manufacturing.drawing);assert.deepEqual(drawingSourceBinding(restored.result,restored.file.manufacturing.properties),drawingSourceBinding(f.source,f.applied));const invalid=JSON.parse(raw);invalid.manufacturing.drawing.audience="customer";assert.throws(()=>parseProjectFile(JSON.stringify(invalid)));assert(!raw.includes('"audience"'));
});
