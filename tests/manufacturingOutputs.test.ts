import { readFileSync } from "node:fs";
import { manufacturingFingerprint } from "../src/manufacturing/canonical";
import test from "node:test";
import assert from "node:assert/strict";
import { outputFixture } from "./manufacturingOutputFixtures";
import { processFront } from "./manufacturingProcessFixtures";
import { createAppliedManufacturingProjection, partitionAppliedCalculations } from "../src/manufacturing/dimensions/applied";
import { assemblePlanningCandidates } from "../src/manufacturing/dimensions/planning";
import { dimensionSize } from "../src/manufacturing/dimensions/presentation";
import { createManufacturingSchedule } from "../src/manufacturing/schedule";
import { createWorkshopSchedule } from "../src/manufacturing/schedulePresentation";
import { resolvePanelManufacturing } from "../src/manufacturing/variants";
import { calculateManufacturingDimensions } from "../src/manufacturing/dimensions/engine";
import { dimensionCases, mfcDimensionFixture, repinDimensionFixture } from "./manufacturingDimensionEngineFixtures";
import { generateDrawingDocument, getDrawingProfile, plotSheet, validateGADocument } from "../src/drawings";
import { exportDrawingPDF } from "../src/drawings/pdf";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { packageManufacturingInput, selectDrawingPackage, referencedPanelSheets } from "../src/drawings/outputPackages";
import { createProjectFile, serializeProjectFile, parseProjectFile } from "../src/project/projectFile";
import { buildProcessProfile, processProfileReference } from "../src/manufacturing/process/library";
import { emptyProcessConfiguration } from "../src/manufacturing/process/assignments";
import { PDFDocument, PDFRawStream, PDFArray, decodePDFRawStream } from "pdf-lib";

const outputGolden=JSON.parse(readFileSync("tests/fixtures/manufacturing-output-integration-v1.json","utf8"));
const projection=(f:ReturnType<typeof outputFixture>)=>createAppliedManufacturingProjection(f.source,f.document,f.configuration,f.projectId);
const drawing=(f:ReturnType<typeof outputFixture>,purpose:"workshop"|"detailed"|"custom"="workshop",projectionConvention:"first-angle"|"third-angle"="third-angle")=>{
 const profile=selectDrawingPackage(manufacturingWorkflowProfile(getDrawingProfile()),purpose);profile.sheet.projectionConvention=projectionConvention;
 const input={properties:f.document,appliedProcess:{projectId:f.projectId,configuration:f.configuration},requestedPanelIds:[processFront],syntheticExample:false};
 const generated=generateDrawingDocument(f.source,profile,undefined,packageManufacturingInput(profile,input));assert(generated.document,generated.issues.join("; "));return generated.document;
};
for(const c of dimensionCases){
 test(`${c.name}: live applied source, BOM fields, schedule and planning use the solver's exact U/V/T stages`,()=>{
  const f=outputFixture(c.name),before=JSON.stringify(f),p=projection(f),o=p.occurrences.find(o=>o.occurrenceId===processFront)!;
  for(const [key,expected]of [["finished",c.finished],["preparedSubstrate",c.prepared],["cuttingBlank",c.blank]] as const){const result=o.result[key];assert.equal(result.state,"known");if(result.state==="known")for(const axis of ["u","v","t"] as const)assert(Math.abs(result.value[axis]-expected[axis])<1e-9);}
  const rows=createManufacturingSchedule(f.source,f.document,undefined,p),row=rows.find(r=>r.componentId===processFront)!;assert.equal(row.manufacturingDimensions,o);assert.equal(row.variantId,o.variantId);
  assert.equal(row.cells[7],dimensionSize(o.result.finished," x "));assert(row.cells[9].includes(dimensionSize(o.result.cuttingBlank," x ")));
  const schedule=createWorkshopSchedule(f.source,f.document,p).flatMap(g=>g.roles.flatMap(r=>r.occurrences));assert.equal(schedule.find(o=>o.row.componentId===processFront)!.row.manufacturingDimensions,o);
  const candidates=assemblePlanningCandidates(f.source,f.document,f.configuration,f.projectId,p);const item=candidates.candidates.find(c=>c.exactOccurrenceIds[0]===processFront)!;
  assert.deepEqual(item.cuttingBlankMm,o.result.cuttingBlank.state==="known"?o.result.cuttingBlank.value:null);assert.deepEqual(item.physicalRequirements.faces,f.document.panels.find(p=>p.componentId===processFront)!.faces);assert.equal(item.productionEligible,false);assert.deepEqual(candidates.trustedProductionItems,[]);
  assert.equal(candidates.candidateQuantity+candidates.excludedQuantity,29);assert.equal(item.requiredStock.state,"missing");assert(item.nestingBlockers.some(b=>b.includes("Stock")));
  assert.equal(JSON.stringify(f),before);assert(Object.isFrozen(p.occurrences[0].result));
 });
 test(`${c.name}: Workshop and Detailed component information preserve shared stage numbers`,()=>{
  const f=outputFixture(c.name),p=projection(f),o=p.occurrences.find(o=>o.occurrenceId===processFront)!;
  for(const purpose of ["workshop","detailed"] as const){const d=drawing(f,purpose);if(c.name==="D")assert.equal(d.sheets.length,outputGolden.packages.find((p:{key:string})=>p.key==="after-applied-D").packages[purpose].count);assert.deepEqual(d.manufacturing!.appliedDimensions,p);const sheets=referencedPanelSheets(d,processFront).filter(s=>s.manufacturingComponentId===processFront);assert(sheets.length);
   const content=sheets.flatMap(s=>[...s.viewports.flatMap(v=>v.annotations),...s.manufacturingTable?.rows.flatMap(r=>r.cells.flat().join(" "))??[]]).join(" ").replace(/\s+/g," ");
   for(const stage of [o.result.finished,o.result.preparedSubstrate,o.result.cuttingBlank])assert(content.includes(dimensionSize(stage," x ")),content);
   assert(content.includes("Production cutting eligibility blocked"));assert.equal(d.componentDimensionPlan.dimensions.length,87);
  }
 });
}

test("exact occurrence partition reconciles every physical panel and legacy BOM quantity exactly once",()=>{
 const f=outputFixture(),p=projection(f),old=resolvePanelManufacturing(f.source,f.document);assert.equal(p.quantity,29);assert.equal(p.variants.reduce((n,v)=>n+v.quantity,0),29);
 assert.deepEqual(p.variants.flatMap(v=>v.componentIds).sort(),f.source.components.filter(c=>c.kind==="panel").map(c=>c.id).sort());assert.equal(old.variants.length,29);assert.equal(p.variants.length,29);
 for(const o of p.occurrences){assert(p.variants.find(v=>v.id===o.variantId)!.componentIds.includes(o.occurrenceId));assert.equal(o.result.binding.manufacturingVariantId,o.variantId);}
});

function partitionInput(input=mfcDimensionFixture()){
 const result=calculateManufacturingDimensions(input,input.binding);
 const requirements={id:"requirements",fingerprint:"complete-same-physical-requirements",componentIds:[],sourceBomIds:[],quantity:1,equivalence:"verified-properties-only" as const,manufacturingInterchangeability:"not-assessed" as const};
 return {occurrenceId:"one",quantity:1,sourceBomId:"bom-1",result,requirements};
}
test("complete compatible requirements combine deterministically while preserving exact membership",()=>{
 const a=partitionInput(),b={...a,occurrenceId:"two"};const g=partitionAppliedCalculations([b,a]);assert.equal(g.length,1);assert.equal(g[0].quantity,2);assert.deepEqual(g[0].componentIds,["one","two"]);assert.deepEqual(g,partitionAppliedCalculations([a,b]));
});
for(const difference of ["blank","process","grain","face","rotation","unresolved","properties","rule-version"]){
 test(`manufacturing compatibility rejects ${difference} differences even with matching geometry or blanks`,()=>{
  const a=partitionInput(),i=difference==="blank"?mfcDimensionFixture({u:600,v:400,t:18},[2,0,0,0],[.5,0,0,0]):mfcDimensionFixture();
  if(difference==="process"&&i.process.state==="known")i.process.value.source.revision="changed";
  if(difference==="grain")i.grain={state:"known",value:{direction:"longitudinal",sense:"positive"}};
  if(difference==="face"&&i.supportedConstruction?.state==="known")i.supportedConstruction.value.faceConstraint={state:"known",value:{active:"b",reversalAllowed:false}};
  if(difference==="rotation"&&i.supportedConstruction?.state==="known")i.supportedConstruction.value.allowedRotations={state:"known",value:[0]};
  if(difference==="rule-version"&&i.process.state==="known")i.process.value.rules[0].pin.version++;
  repinDimensionFixture(i);
  const b={...partitionInput(i),occurrenceId:"two"};
  assert.notEqual(b.result.calculation,"blocked");
  if(difference==="unresolved")b.result.compatibilitySignature={state:"unresolved",reason:"Missing layout constraints"};
  if(difference==="properties")b.requirements.fingerprint="different-treatment";
  assert.equal(partitionAppliedCalculations([a,b]).length,2);
 });
}

test("missing preparation preserves finished and prepared stages and excludes numeric planning candidates",()=>{
 const f=outputFixture();f.draft.edges["u-min"].preparation={state:"missing",reason:"No preparation supplied"};f.draft.version=2;
 const entry=buildProcessProfile(f.draft);f.configuration.assignments[0].profile=processProfileReference(f.catalogue.id,entry);
 const p=projection(f),o=p.occurrences.find(o=>o.occurrenceId===processFront)!;
 assert.equal(o.result.finished.state,"known");assert.equal(o.result.preparedSubstrate.state,"known");assert.notEqual(o.result.cuttingBlank.state,"known");
 const a=assemblePlanningCandidates(f.source,f.document,f.configuration,f.projectId,p);assert(!a.candidates.length);assert.equal(a.excludedQuantity,29);
});
test("profile migration invalidates applied output; library editing alone leaves the applied source unchanged",()=>{
 const f=outputFixture(),p=projection(f);f.draft.version=2;f.draft.edges["u-min"].preparation={state:"known",value:1};f.catalogue.processProfiles!.push(buildProcessProfile(f.draft));assert.deepEqual(projection(f),p);
 f.configuration.assignments[0].profile=processProfileReference(f.catalogue.id,f.catalogue.processProfiles![1]);const migrated=projection(f);assert.notEqual(migrated.sourceIdentity,p.sourceIdentity);assert.notDeepEqual(migrated.occurrences,p.occurrences);assert.throws(()=>assemblePlanningCandidates(f.source,f.document,f.configuration,f.projectId,p),/Stale/);
});
test("draft configuration and undo restore leave the original applied projection deterministic",()=>{
 const f=outputFixture(),p=projection(f),proposal=structuredClone(f.configuration);proposal.assignments=[];assert.deepEqual(projection(f),p);assert.notDeepEqual(createAppliedManufacturingProjection(f.source,f.document,proposal,f.projectId),p);assert.deepEqual(projection(f),p);
});
test("other project identities and altered numeric results cannot reuse planning admission",()=>{
 const f=outputFixture(),p=projection(f);assert.throws(()=>assemblePlanningCandidates(f.source,f.document,f.configuration,"different-project",p),/Stale/);
 const changed=structuredClone(p),o=changed.occurrences.find(o=>o.occurrenceId===processFront)!;if(o.result.cuttingBlank.state==="known")o.result.cuttingBlank.value.u++;
 assert.throws(()=>assemblePlanningCandidates(f.source,f.document,f.configuration,f.projectId,changed),/Stale/);
});
test("unassigned family remains unresolved and cannot fabricate finished or cutting values",()=>{
 const f=outputFixture(),p=createAppliedManufacturingProjection(f.source,f.document,emptyProcessConfiguration(),f.projectId);assert(p.occurrences.every(o=>o.result.finished.state!=="known"&&o.result.cuttingBlank.state!=="known"));
});
test("input changes invalidate projection: material, edge, grain, face, revision",()=>{
 const f=outputFixture(),p=projection(f);
 for(const key of ["material","edges","grain","faces","binding"] as const){const doc=structuredClone(f.document),r=doc.panels.find(p=>p.componentId===processFront)!;
  if(key==="material")r.material={status:"unassigned",reason:"changed"};if(key==="grain")r.grain={status:"unassigned",reason:"changed"};if(key==="edges")r.edges[0].treatment={status:"unassigned",reason:"changed"};if(key==="faces")r.faces[0].finish={status:"unassigned",reason:"changed"};if(key==="binding")doc.binding.engineeringRevision="stale";
  assert.throws(()=>assemblePlanningCandidates(f.source,doc,f.configuration,f.projectId,p));
 }
});
test("untrusted imported approval cannot activate applied calculations or trusted cutting items",()=>{
 const f=outputFixture(),c=structuredClone(f.configuration);c.assignments[0].profile.entry.profile.approval={status:"authorised",authorityRef:"fake",evidenceRefs:["fake.pdf"],subjectFingerprint:"fake"};assert.throws(()=>createAppliedManufacturingProjection(f.source,f.document,c,f.projectId),/fabricated approval/);
});

test("Save/Open preserves exact process pins and recomputes derived dimensions",()=>{
 const f=outputFixture(),p=projection(f);f.content.manufacturing.process=f.configuration;const file=serializeProjectFile(createProjectFile(f.content,1,"2026-11-30T12:00:00.000Z"));assert(!file.includes('"cuttingBlank"'));const parsed=parseProjectFile(file);assert(parsed.file);
 const stored=parsed.file!.manufacturing;assert.deepEqual(createAppliedManufacturingProjection(f.source,stored.properties,stored.process,f.projectId),p);
});

test("actual vector PDF prints shared stages and rejected altered applied projection",async()=>{
 const f=outputFixture("C"),d=drawing(f,"workshop"),bytes=await exportDrawingPDF(d),pdf=await PDFDocument.load(bytes);assert.equal(pdf.getPageCount(),d.sheets.length);
 const content=pdf.getPages().map(p=>{const refs=p.node.Contents();return(refs instanceof PDFArray?refs.asArray():[refs]).filter(Boolean).map(ref=>{const raw=pdf.context.lookup(ref);return raw instanceof PDFRawStream?Buffer.from(decodePDFRawStream(raw).decode()).toString():"";}).join("\n");}).join("\n");
 assert(content.includes(Buffer.from("598.5 x 400 x 18 mm").toString("hex").toUpperCase()));
 const changed=structuredClone(d);changed.manufacturing!.appliedDimensions!.occurrences[0].quantity++;assert(validateGADocument(changed).length);await assert.rejects(exportDrawingPDF(changed));
});
for(const convention of ["first-angle","third-angle"] as const)test(`${convention}: applied dimensions preserve design measurements, view convention and Custom references`,()=>{
 const f=outputFixture(),d=drawing(f,"custom",convention);assert.equal(d.projectionConvention,convention);assert.equal(d.componentDimensionPlan.dimensions.length,87);assert.equal(d.functionalDimensionPlan.requests.filter(r=>r.required).length,26);assert(referencedPanelSheets(d,processFront).some(s=>s.manufacturingComponentId===processFront));
 const s=d.sheets.find(s=>s.manufacturingComponentId===processFront)!;const content=plotSheet(d,s).filter(e=>e.kind==="text").map(e=>e.text).join(" ");assert(content.includes("Calculated initial"));
});

test("equal calculated blanks with distinct valid physical edge/preparation requirements remain separate",()=>{
 const a=mfcDimensionFixture(),b=mfcDimensionFixture({u:600,v:400,t:18},[2,0,0,0],[2,0,0,0]);
 const one=partitionInput(a),two={...partitionInput(b),occurrenceId:"two"};assert.deepEqual(one.result.cuttingBlank,two.result.cuttingBlank);assert.notDeepEqual(one.result.compatibilitySignature,two.result.compatibilitySignature);assert.equal(partitionAppliedCalculations([one,two]).length,2);
});
test("mirrored signed frames preserve local stages and exact physical edge identity in applied outputs",()=>{
 const f=outputFixture(),original=projection(f).occurrences.find(o=>o.occurrenceId===processFront)!;
 const record=f.document.panels.find(p=>p.componentId===processFront)!;record.orientation.u.sign=-1;record.orientation.v.sign=-1;
 // Same binding procedure as the existing validated orientation adapter.
 record.binding.orientationSnapshot=manufacturingFingerprint(record.orientation);
 const mirrored=projection(f).occurrences.find(o=>o.occurrenceId===processFront)!;assert.deepEqual(mirrored.result.cuttingBlank,original.result.cuttingBlank);assert.notEqual(mirrored.result.inputFingerprint,original.result.inputFingerprint);assert.equal(mirrored.input.frame.edges["u-min"].edgeId,original.input.frame.edges["u-min"].edgeId);
});
for(const count of [3,5])test(`${count} drawers: non-default applied demand and engineering dimensions reconcile`,()=>{
 const f=outputFixture("C",count),p=projection(f);assert.equal(p.quantity,5+6*count);assert.equal(p.occurrences.filter(o=>o.result.cuttingBlank.state==="known").length,count);const a=assemblePlanningCandidates(f.source,f.document,f.configuration,f.projectId,p);assert.equal(a.candidateQuantity,count);assert.equal(a.candidateQuantity+a.excludedQuantity,p.quantity);
});

test("rotated physical frame uses U along the smaller span without size sorting",()=>{
 const f=outputFixture(),record=f.document.panels.find(p=>p.componentId===processFront)!;
 
 record.orientation={u:{axis:"y",sign:1},v:{axis:"x",sign:-1},normal:{axis:"z",sign:1}};record.binding.orientationSnapshot=manufacturingFingerprint(record.orientation);
 const o=projection(f).occurrences.find(o=>o.occurrenceId===processFront)!;assert.equal(o.result.nominal.u,400);assert.equal(o.result.nominal.v,600);assert.equal(o.result.cuttingBlank.state,"known");if(o.result.cuttingBlank.state==="known"){assert.equal(o.result.cuttingBlank.value.u,397.75);assert(Math.abs(o.result.cuttingBlank.value.v-599.4)<1e-9);}assert.equal(o.input.frame.orientation.v.sign,-1);
});
test("equal finished panels assigned different current process versions have different blanks and live variant references",()=>{
 const f=outputFixture(),v2=structuredClone(f.draft);v2.version=2;v2.edges["u-min"].preparation={state:"known",value:1};const entry=buildProcessProfile(v2);
 f.configuration.assignments.push(f.assignment("individual",[processFront],entry));
 const p=projection(f),one=p.occurrences.find(o=>o.occurrenceId===processFront)!,two=p.occurrences.find(o=>o.occurrenceId==="chest/drawer-2/front")!;assert.deepEqual(one.result.finished,two.result.finished);assert.notDeepEqual(one.result.cuttingBlank,two.result.cuttingBlank);assert.notEqual(one.variantId,two.variantId);assert.equal(p.quantity,29);
});

test("freezing derived outputs does not freeze or mutate applied records, geometry or catalogue inputs",()=>{
 const f=outputFixture();projection(f);const record=f.document.panels.find(p=>p.componentId===processFront)!;assert.equal(Object.isFrozen(record.orientation),false);assert.equal(Object.isFrozen(record.material),false);assert.equal(Object.isFrozen(f.source.components[0].dimensions),false);assert.equal(Object.isFrozen(f.entry.rawStockThicknessMm),false);
});
