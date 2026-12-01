/** Ephemeral projection of CURRENT applied state. Never serialized as geometry.
 * All stage arithmetic belongs to engine.ts; consumers only format these results. */
import { dimensionReference } from "./references";
import type { FurnitureResult } from "../../furniture";
import type { ManufacturingGroup, PanelManufacturingDocument } from "../types";
import type { DimensionCalculationInput, DimensionCalculationOutput } from "./contracts";
import type { ProcessConfiguration } from "../process/assignments";
import { emptyProcessConfiguration, effectiveProcessAssignment, parseProcessConfiguration } from "../process/assignments";
import { captureProcessDimensionInput } from "../process/calculations";
import { calculateManufacturingDimensions } from "./engine";
import { resolvePanelManufacturing } from "../variants";
import { manufacturingFingerprint as fingerprint, equalManufacturingData } from "../canonical";

export interface AppliedDimensionOccurrence {
  occurrenceId: string; quantity: number; sourceBomId: string; variantId: string;
  profileName: string | null; assignment: "project" | "group" | "individual" | null;
  input: DimensionCalculationInput; result: DimensionCalculationOutput;
}
export interface AppliedManufacturingProjection {
  policy: "applied-manufacturing-1"; projectId: string; engineeringRevision: string;
  sourceIdentity: string; occurrences: AppliedDimensionOccurrence[];
  variants: ManufacturingGroup[]; quantity: number; manufacturingReady: false;
}
// Factory-owned weak receipts: exact detached inputs, never a digest or revision-only
// cache key. Collection of the projection releases its receipt. Deserialized or
// caller-created projections have no receipt and require full recalculation.
const projectionSources = new WeakMap<AppliedManufacturingProjection, {
  source: FurnitureResult; document: PanelManufacturingDocument;
  configuration: ProcessConfiguration; projectId: string;
}>();
export function verifyAppliedManufacturingProjection(source: FurnitureResult, document: PanelManufacturingDocument, configuration: ProcessConfiguration, projectId: string, projection: AppliedManufacturingProjection): AppliedManufacturingProjection {
  const receipt = projectionSources.get(projection);
  if (receipt) {
    if (receipt.projectId !== projectId || !equalManufacturingData(receipt.source, source) || !equalManufacturingData(receipt.document, document) || !equalManufacturingData(receipt.configuration, configuration)) throw new Error("Stale applied manufacturing projection.");
    return projection;
  }
  const current = createAppliedManufacturingProjection(source, document, configuration, projectId);
  if (!equalManufacturingData(current, projection)) throw new Error("Stale or altered applied manufacturing projection.");
  return current;
}
function freeze<T>(v: T): T { if (v && typeof v === "object") { Object.values(v).forEach(freeze); Object.freeze(v); } return v; }
/** Complete compatibility plus the existing physical requirements partition.
 * Unresolved compatibility never pools, even when all visible numbers match. */
export function partitionAppliedCalculations(rows: { occurrenceId: string; quantity: number; sourceBomId: string; result: DimensionCalculationOutput; requirements: ManufacturingGroup }[]): ManufacturingGroup[] {
  const groups = new Map<string, ManufacturingGroup>();
  for (const row of [...rows].sort((a,b)=>a.occurrenceId<b.occurrenceId?-1:a.occurrenceId>b.occurrenceId?1:0)) {
    const signature = row.result.compatibilitySignature;
    const compatible = signature.state === "known" && row.requirements.equivalence === "verified-properties-only" && row.result.cuttingBlank.state === "known" && row.result.calculation !== "blocked";
    const key = fingerprint({ policy: "applied-manufacturing-variant-1", requirements: row.requirements.fingerprint,
      ...(compatible ? { compatibility: signature.value } : { occurrence: row.occurrenceId, input: row.result.inputFingerprint }) });
    const id = `manufacturing-variant:${dimensionReference(key)}`, group = groups.get(id);
    if(group && group.fingerprint!==key)throw new Error("Manufacturing variant reference collision; keep occurrences separate.");
    if (group) { group.componentIds.push(row.occurrenceId); group.quantity += row.quantity; group.sourceBomIds = [...new Set([...group.sourceBomIds,row.sourceBomId])].sort(); }
    else groups.set(id,{ id, fingerprint:key, componentIds:[row.occurrenceId], sourceBomIds:[row.sourceBomId], quantity:row.quantity, equivalence:compatible?"verified-properties-only":"unresolved-occurrence", manufacturingInterchangeability:"not-assessed" });
  }
  return [...groups.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
}
export function createAppliedManufacturingProjection(source: FurnitureResult, document: PanelManufacturingDocument, configuration: ProcessConfiguration = emptyProcessConfiguration(), projectId = "local-project"): AppliedManufacturingProjection {
  if (!projectId.trim()) throw new Error("Applied manufacturing requires an exact project identity.");
  // Existing resolver checks geometry, source revision, catalogue pins and exact membership.
  const plan = resolvePanelManufacturing(source,document), config = parseProcessConfiguration(configuration,source);
  const sourceIdentity = dimensionReference(fingerprint({ policy:"applied-manufacturing-1", projectId, source:document.binding, document, config }));
  const captured = [...document.panels].sort((a,b)=>a.componentId<b.componentId?-1:1).map(p=>{
    const input = structuredClone(captureProcessDimensionInput(source,document,config,projectId,p.componentId,plan));
    const panel = source.components.find(c=>c.id===p.componentId)!;
    const assignment = effectiveProcessAssignment(config,p.componentId);
    return { occurrenceId:p.componentId, quantity:panel.quantity, sourceBomId:input.binding.sourceBomId,
      profileName:assignment?.profile.entry.name??null, assignment:assignment?.scope.kind??null,
      input, result:calculateManufacturingDimensions(input,input.binding), requirements:plan.variants.find(v=>v.componentIds.includes(p.componentId))! };
  });
  const variants = partitionAppliedCalculations(captured);
  const occurrences = captured.map((row):AppliedDimensionOccurrence=>{
    const variantId = variants.find(v=>v.componentIds.includes(row.occurrenceId))!.id;
    row.input.binding.manufacturingVariantId = variantId;
    row.input.overrides.forEach(o=>{o.binding={...row.input.binding};});
    // Release the pre-partition result as each exact variant-bound result is
    // calculated. Keeping both full fingerprint generations for every panel
    // until the end doubles temporary memory during large-job revalidation.
    row.result = calculateManufacturingDimensions(row.input,row.input.binding);
    const {requirements:_requirements,...occurrence}=row; void _requirements;
    return {...occurrence,variantId};
  });
  const ids = variants.flatMap(v=>v.componentIds), expected = source.components.filter(c=>c.kind==="panel");
  const quantity = occurrences.reduce((n,r)=>n+r.quantity,0);
  if (new Set(ids).size!==ids.length || ids.length!==expected.length || expected.some(p=>!ids.includes(p.id)) || variants.reduce((n,v)=>n+v.quantity,0)!==quantity || expected.reduce((n,p)=>n+p.quantity,0)!==quantity) throw new Error("Manufacturing partition lost or duplicated a physical panel.");
  const projection: AppliedManufacturingProjection = freeze({policy:"applied-manufacturing-1",projectId,engineeringRevision:source.specificationRevision,sourceIdentity,occurrences,variants,quantity,manufacturingReady:false});
  projectionSources.set(projection, structuredClone({source, document, configuration, projectId}));
  return projection;
}
