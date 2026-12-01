/** Future nester demand assembly, deliberately no packing or production export. */
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument, PanelManufacturingProperties, GrainSpecification, FaceKey } from "../types";
import type { ProcessConfiguration } from "../process/assignments";
import type { CatalogueReference } from "../catalogue";
import type { DimensionBinding, DimensionsMm, PhysicalDimensionFrame, Requirement, VersionPin } from "./contracts";
import type { AppliedManufacturingProjection } from "./applied";
import type { NestingStockEvidence } from "./eligibility";
import { createAppliedManufacturingProjection } from "./applied";
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { assessNestingEligibility } from "./eligibility";
export interface PlanningCandidate {
  kind:"calculated-planning-candidate"; productionEligible:false; manufacturingReady:false;
  exactOccurrenceIds:[string]; quantity:number; variantId:string; binding:DimensionBinding;
  appliedSourceIdentity:string; inputFingerprint:string; cuttingBlankMm:DimensionsMm;
  material:CatalogueReference; rawStockThicknessMm:number; requiredStock:Requirement<NestingStockEvidence>;
  grain:GrainSpecification; allowedRotations:Requirement<(0|90|180|270)[]>;
  faceConstraint:Requirement<{active:FaceKey;reversalAllowed:boolean}>;
  physicalRequirements:Pick<PanelManufacturingProperties,"stockOrientation"|"grainMatching"|"faces"|"edges"|"otherRequirements">;
  frame:PhysicalDimensionFrame; processPin:VersionPin; rulePins:VersionPin[];
  calculation:"illustrative"|"calculated-unverified"|"source-verified";
  nestingBlockers:string[]; eligibility:{status:"blocked";reasons:string[]};
}
export interface PlanningAssembly {
  policy:"planning-candidates-1"; appliedSourceIdentity:string;
  candidates:PlanningCandidate[]; excluded:{occurrenceId:string;quantity:number;reasons:string[]}[];
  demandedQuantity:number; candidateQuantity:number; excludedQuantity:number;
  trustedProductionItems:[]; manufacturingReady:false;
  /** Deliberately separate from per-panel blanks; no machine/supplier defaults. */
  machineRequirements:readonly string[];
}
export function assemblePlanningCandidates(source:FurnitureResult,document:PanelManufacturingDocument,config:ProcessConfiguration,projectId:string,projection:AppliedManufacturingProjection,stockByOccurrence:Record<string,Requirement<NestingStockEvidence>>={}):PlanningAssembly {
  const current=createAppliedManufacturingProjection(source,document,config,projectId);
  if(fingerprint(current)!==fingerprint(projection))throw new Error("Stale or altered applied dimension projection. Recompute from the current project before candidate assembly.");
  const candidates:PlanningCandidate[]=[],excluded:PlanningAssembly["excluded"]=[];
  for(const o of current.occurrences){
    const {input:i,result:r}=o;
    if(r.calculation==="blocked"||r.cuttingBlank.state!=="known"||i.material.state!=="known"||r.rawStockThicknessMm.state!=="known"||i.grain.state!=="known"||r.processPin.state!=="known"||i.supportedConstruction?.state!=="known"){
      excluded.push({occurrenceId:o.occurrenceId,quantity:o.quantity,reasons:[...new Set(["Complete valid applied blank, material, raw thickness, process and grain are required.",...r.unresolved.map(d=>`${d.path}: ${d.message}`)])]});continue;
    }
    const record=document.panels.find(p=>p.componentId===o.occurrenceId)!;
    const stock=stockByOccurrence[o.occurrenceId]??{state:"missing",reason:"Exact stock identity/version, sheet dimensions and source are not supplied."};
    const admission=assessNestingEligibility(r,i,i.binding,stock);
    const blockers=r.unresolved.filter(d=>d.code!=="unapproved-rule").map(d=>`${d.path}: ${d.message}`);
    if(record.stockOrientation.status==="unassigned")blockers.push("Explicit physical stock orientation is required before placement.");
    if(record.grainMatching.status==="unassigned"||record.grainMatching.value.kind==="specified")blockers.push("Grain matching/registration requirements need explicit layout support and review.");
    if(record.faces.some(f=>f.requirements.status==="unassigned"))blockers.push("Physical face requirements remain unresolved.");
    if(record.otherRequirements.status==="unassigned"||record.otherRequirements.value.length)blockers.push("Additional manufacturing constraints require explicit review before placement.");
    if(stock.state!=="known")blockers.push(stock.reason);
    else blockers.push(...admission.reasons.filter(s=>!s.startsWith("No trusted")&&!s.startsWith("Illustrative")&&!s.startsWith("Manufacturing compatibility")));
    // No machine dimensions, kerf or sheet trimming enter component arithmetic.
    blockers.push("Stock sheet U/V and machine kerf, perimeter trims, guillotine restrictions, sequence and minimum reusable offcuts require separate explicit configuration.");
    candidates.push({kind:"calculated-planning-candidate",productionEligible:false,manufacturingReady:false,exactOccurrenceIds:[o.occurrenceId],quantity:o.quantity,variantId:o.variantId,binding:r.binding,
      appliedSourceIdentity:current.sourceIdentity,inputFingerprint:r.inputFingerprint,cuttingBlankMm:r.cuttingBlank.value,material:i.material.value.product,rawStockThicknessMm:r.rawStockThicknessMm.value,requiredStock:stock,
      physicalRequirements:structuredClone({stockOrientation:record.stockOrientation,grainMatching:record.grainMatching,faces:record.faces,edges:record.edges,otherRequirements:record.otherRequirements}),
      grain:i.grain.value,allowedRotations:i.supportedConstruction.value.allowedRotations,faceConstraint:i.supportedConstruction.value.faceConstraint,frame:i.frame,processPin:r.processPin.value,rulePins:r.rules,calculation:r.calculation,
      nestingBlockers:[...new Set(blockers)],eligibility:{status:"blocked",reasons:admission.reasons}});
  }
  const candidateQuantity=candidates.reduce((n,c)=>n+c.quantity,0),excludedQuantity=excluded.reduce((n,c)=>n+c.quantity,0);
  if(candidateQuantity+excludedQuantity!==current.quantity)throw new Error("Planning demand quantity does not reconcile.");
  return {policy:"planning-candidates-1",appliedSourceIdentity:current.sourceIdentity,candidates,excluded,demandedQuantity:current.quantity,candidateQuantity,excludedQuantity,trustedProductionItems:[],manufacturingReady:false,
    machineRequirements:["Stock sheet U/V", "Stock thickness", "Saw kerf", "Sheet perimeter trimming", "Guillotine restrictions", "Cutting sequence", "Minimum reusable offcuts"]};
}
