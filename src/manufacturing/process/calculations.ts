/** Captures current applied inputs for the existing 5B solver. No geometry writes. */
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument, ManufacturingProperty, PanelManufacturingPlan } from "../types";
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { createPanelTopology, EDGE_KEYS, panelEdgeId, panelFaceId } from "../topology";
import { resolvePanelManufacturing } from "../variants";
import type { DimensionCalculationInput, DimensionCalculationOutput, Requirement } from "../dimensions/contracts";
import { calculateManufacturingDimensions, dimensionRuleFingerprint } from "../dimensions/engine";
import { effectiveProcessAssignment } from "./assignments";
import type { ProcessConfiguration } from "./assignments";
import { known, missing } from "./library";

const fact = <T>(p: ManufacturingProperty<T>): Requirement<T> => p.status === "unassigned" ? missing(p.reason) : known(structuredClone(p.value));
export function captureProcessDimensionInput(source: FurnitureResult, document: PanelManufacturingDocument, config: ProcessConfiguration, projectId: string, occurrenceId: string, plan?: PanelManufacturingPlan): DimensionCalculationInput {
  const panel = source.components.find(p => p.kind === "panel" && p.id === occurrenceId), record = document.panels.find(p => p.componentId === occurrenceId);
  if (!panel || panel.kind !== "panel" || !record) throw new Error("Select an exact current physical panel.");
  const topology = createPanelTopology(panel, record.orientation), assignment = effectiveProcessAssignment(config, occurrenceId), entry = assignment?.profile.entry;
  const profile = entry?.profile, material = record.material.status !== "unassigned" ? record.material.value : null;
  const binding = { projectId, occurrenceId, assemblyId: panel.assemblyId, sourceBomId: source.bom.find(b => b.componentIds.includes(occurrenceId))!.id,
    manufacturingVariantId: (plan??resolvePanelManufacturing(source, document)).variants.find(v => v.componentIds.includes(occurrenceId))!.id,
    engineeringRevision: source.specificationRevision, appliedSpecificationFingerprint: fingerprint({ record, assignment }), sourceSnapshot: document.binding.sourceSnapshot };
  const input: DimensionCalculationInput = { contractVersion: "manufacturing-dimensions-proposal-1", units: "mm", binding, nominal: topology.frame.size,
    convention: profile ? known("finished-envelope") : missing("Select an applicable process profile"),
    frame: { orientation: record.orientation, edges: Object.fromEntries(EDGE_KEYS.map(edge => [edge, { edgeId: panelEdgeId(occurrenceId, edge), affects: edge.startsWith("u") ? "u" : "v" }])) as DimensionCalculationInput["frame"]["edges"], faces: { a: panelFaceId(occurrenceId, "a"), b: panelFaceId(occurrenceId, "b") } },
    material: material?.catalogue && profile && entry && fingerprint(material.catalogue)===fingerprint(entry.material) ? known({ stockMaterialId: material.stockMaterialId, materialSystemId: profile.applicability.materialSystemId, product: material.catalogue }) : missing("Applied material must match the profile's exact catalogue namespace and pinned definition; a name alone does not establish MFC applicability"),
    rawStockThicknessMm: entry?.rawStockThicknessMm ?? missing("Raw thickness not supplied"), finishedThicknessMm: profile ? known(panel.thickness) : missing("Finished-envelope family not assigned"),
    edges: Object.fromEntries(EDGE_KEYS.map(edge => {
      const treatment = record.edges.find(e => e.edgeId === panelEdgeId(occurrenceId, edge))!.treatment;
      const t = treatment.status !== "unassigned" ? treatment.value : null;
      const rule = profile?.rules.find(r => r.effectKey === `build-up:${edge}`);
      return [edge, { treatment: t?.kind === "none" ? "none" : t ? "specified" : "unknown", product: t && t.kind !== "none" && t.catalogue ? known(t.catalogue) : missing("No pinned edge product"),
        nominalProductThicknessMm: t && t.kind !== "none" && t.nominalThicknessMm.status !== "unassigned" && t.nominalThicknessMm.value !== null ? known(t.nominalThicknessMm.value) : missing("Nominal product thickness not specified"),
        effectiveBuildUpMm: rule?.parameters[0].value ?? missing("No effective build-up rule"), stripWidthMm: missing("Strip width is independent and not supplied by this process"), thicknessOverhangMm: missing("Overhang is independent and not supplied") }];
    })) as DimensionCalculationInput["edges"],
    surfaceTreatments: { a: missing("Unchanged face not established"), b: missing("Unchanged face not established") }, grain: fact(record.grain),
    process: profile ? known(structuredClone(profile)) : missing("No process profile assigned"), expectedProcessPin: profile ? known(profile.pin) : missing("No process pin"), overrides: [],
    precision: { calculation: "binary64-no-intermediate-rounding", displayDecimalPlaces: 3 },
    supportedConstruction: profile && assignment?.engineeringRevision === source.specificationRevision && !(record.otherRequirements.status!=="unassigned"&&record.otherRequirements.value.length) ? known({ family: "rectangular-prefaced-mfc-1", geometry: "rectangular", materialFamily: "pre-faced-mfc",
      conventionSource: profile.source, sourceDimensionsMm: panel.dimensions, thicknessAxis: panel.thicknessAxis, expectedRulePins: profile.rules.map(r => r.pin),
      faceConstraint: missing("Active face/reversal is a future stock-layout requirement"), allowedRotations: missing("Rotation constraints need explicit stock-layout review") }) : missing("No current reviewed construction-family assignment; review after geometry changes") };
  if (profile) for (const face of ["a", "b"] as const) {
    const applied = record.faces.find(f => f.faceId === panelFaceId(occurrenceId, face))!.finish;
    const r = profile.rules.find(r => r.effectKey === `unchanged-face:${face}`)!;
    // A profile never fills unknown applied face treatments with a zero effect.
    if (applied.status !== "unassigned" && applied.value.kind === "none" && r.parameters[0].value.state === "known") input.surfaceTreatments[face] = known({ product: null, dimensionalRule: r.pin });
  }
  if (profile && assignment) for (const o of assignment.overrides) {
    const base = profile.rules.find(r => r.effectKey === `${o.parameter === "effective-build-up-mm" ? "build-up" : "preparation"}:${o.edge}`)!;
    const replacement = structuredClone(base); replacement.pin = { ...base.pin, id: `${base.pin.id}/project-override`, fingerprint: "pending" };
    replacement.parameters[0].value = structuredClone(o.value); replacement.source = structuredClone(o.source);
    replacement.approval = { status: "unreviewed", reason: "Project override; no trusted approval." }; replacement.pin.fingerprint = dimensionRuleFingerprint(replacement);
    input.overrides.push({ id: replacement.pin.id, replacesRule: base.pin, replacement, approval: replacement.approval, binding });
    if (o.parameter === "effective-build-up-mm") input.edges[o.edge].effectiveBuildUpMm = structuredClone(o.value);
    if (input.supportedConstruction?.state === "known") input.supportedConstruction.value.expectedRulePins = input.supportedConstruction.value.expectedRulePins.map(p => p.id === base.pin.id ? replacement.pin : p);
  }
  return input;
}
export function calculateProcessOccurrence(source: FurnitureResult, document: PanelManufacturingDocument, config: ProcessConfiguration, projectId: string, occurrenceId: string, plan?: PanelManufacturingPlan): DimensionCalculationOutput {
  const input = captureProcessDimensionInput(source, document, config, projectId, occurrenceId,plan);
  return calculateManufacturingDimensions(input, input.binding);
}
