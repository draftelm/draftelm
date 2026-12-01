/** Invented unverified test inputs, never supplier data or company approval. */
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { applyPanelPropertyDraft, catalogueReference, createPanelManufacturingDocument, panelPropertyDraft, stageCataloguePreset } from "../src/manufacturing";
import type { CatalogueEntry, ManufacturingCatalogue } from "../src/manufacturing/catalogue";
import { EDGE_KEYS } from "../src/manufacturing/topology";
import { buildProcessProfile, known, processProfileReference } from "../src/manufacturing/process/library";
import type { ProcessProfileDraft, ProcessProfileEntry } from "../src/manufacturing/process/library";
import type { ProcessAssignment, ProcessConfiguration } from "../src/manufacturing/process/assignments";
import type { ProjectContent } from "../src/project/projectFile";
import { getDrawingProfile } from "../src/drawings/profiles";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";

export const processFront = "chest/drawer-1/front", processFronts = [1,2,3,4].map(n=>`chest/drawer-${n}/front`);
export function processFixture(build = [2,1,.8,0], preparation = [.5,.25,.2,0], specification=createDemoChestSpecification()) {
  const source=generateFurniture(specification);
  const panel=source.components.find(p=>p.id===processFront)!;
  if(panel.kind!=="panel")throw new Error("Panel fixture");
  const material:CatalogueEntry={id:"test-board",version:1,name:"Unverified test board",kind:"material",owner:{kind:"project",id:"test-project"},syntheticExample:false,specification:{status:"provisional",reason:"Invented test input",value:{kind:"material",stockMaterialId:panel.materialId,nominalThicknessMm:panel.thickness,manufacturerCodes:[],supplierCodes:[]}}};
  const edge:CatalogueEntry={id:"test-band",version:1,name:"Unverified test edging",kind:"edge-treatment",owner:material.owner,syntheticExample:false,specification:{status:"provisional",reason:"Invented test input",value:{kind:"edge-treatment",treatmentKind:"edge-band",nominalThicknessMm:2,specificationId:"test-band-spec",manufacturerCodes:[],supplierCodes:[]}}};
  let catalogue:ManufacturingCatalogue={schemaVersion:1,id:"test-library",entries:[material,edge]};
  const boardRef=catalogueReference(catalogue.id,material),bandRef=catalogueReference(catalogue.id,edge);
  let document=createPanelManufacturingDocument(source);
  for(const id of source.components.filter(p=>/^chest\/drawer-\d+\/front$/.test(p.id)).map(p=>p.id)){
    let d=panelPropertyDraft(document.panels.find(p=>p.componentId===id)!);
    d=stageCataloguePreset(d,boardRef,{kind:"material"});d.grain="non-directional";
    d.faces.a.finish="none";d.faces.b.finish="none";
    EDGE_KEYS.forEach((key,i)=>{if(build[i])d=stageCataloguePreset(d,bandRef,{kind:"edge-treatment",edge:key});else d.edges[key].kind="none";});
    document=applyPanelPropertyDraft(document,source,[id],d);
  }
  const draft:ProcessProfileDraft={id:"test-process",version:1,name:"Unverified test process",description:"Invented arithmetic input",owner:material.owner,material:boardRef,materialSystemId:"test-prefaced-mfc",rawStockThicknessMm:known(panel.thickness),source:{kind:"unverified-user-input",reference:"Test process input",revision:"test-r1"},evidence:[],unchangedFaces:true,
    edges:Object.fromEntries(EDGE_KEYS.map((key,i)=>[key,{treatment:build[i]?"edge-band":"none",product:build[i]?bandRef:null,buildUp:known(build[i]),preparation:known(preparation[i]),buildRange:{min:0,max:10},preparationRange:{min:0,max:10}}])) as ProcessProfileDraft["edges"]};
  const entry=buildProcessProfile(draft);catalogue={...catalogue,processProfiles:[entry]};
  const assignment=(kind:ProcessAssignment["scope"]["kind"]="individual",ids=[processFront],profile:ProcessProfileEntry=entry):ProcessAssignment=>({scope:{kind,key:kind==="individual"?ids[0]:kind==="project"?"default":"drawer-fronts",componentIds:ids},profile:processProfileReference(catalogue.id,profile),overrides:[],engineeringRevision:source.specificationRevision});
  const config:ProcessConfiguration={schemaVersion:1,assignments:[]};
  const content:ProjectContent={identity:{id:"test-project",name:"Process test"},specification,manufacturing:{properties:document,syntheticExample:false,beforeExample:null,catalogue,panelViews:{},drawing:{profile:manufacturingWorkflowProfile(getDrawingProfile()),baseProfileId:"furniture-workshop"},mode:"basic",area:"panels"},presentation:{workspace:"manufacturing",selectedIds:[processFront],activeId:processFront},recovery:null};
  return {source,specification,document,catalogue,entry,draft,assignment,config,content};
}
