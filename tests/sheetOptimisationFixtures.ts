/** Explicitly invented MFC projects; no supplier dimensions or machine defaults.
 * Every blank is computed by the real applied projection / 5B process engine. */
import type { FurnitureResult, PanelComponent } from "../src/furniture";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { generateFurnitureBOM } from "../src/furniture/bom";
import { createPanelManufacturingDocument, provisionalProperty as proposed } from "../src/manufacturing/properties";
import { catalogueReference } from "../src/manufacturing/catalogue";
import type { CatalogueEntry } from "../src/manufacturing/catalogue";
import { buildProcessProfile, known, processProfileReference } from "../src/manufacturing/process/library";
import type { ProcessProfileDraft } from "../src/manufacturing/process/library";
import type { ProcessConfiguration } from "../src/manufacturing/process/assignments";
import { createAppliedManufacturingProjection } from "../src/manufacturing/dimensions/applied";
import { assemblePlanningCandidates } from "../src/manufacturing/dimensions/planning";
import { manufacturingFingerprint as fingerprint } from "../src/manufacturing/canonical";
import { EDGE_KEYS } from "../src/manufacturing/topology";
import { preparePlanningInputs } from "../src/manufacturing/nesting/preparation";
import type { PlanningPreparationInputs } from "../src/manufacturing/nesting/preparation";
import type { PlanningJobInputs, PlanningSettings, PlanningStock } from "../src/manufacturing/nesting";
export interface TestPart { u: number; v: number; t?: number; material?: string; preparation?: number }
export const plainFace = () => ({ decorative: false, reverse: false, visibleInService: false, goodFaceRequirements: [] });
export const testSettings = (): PlanningSettings => ({ kerf: 3, trim: { left: 0, right: 0, top: 0, bottom: 0 }, trimConvention: "total-perimeter-exclusion-including-boundary-cut", mode: "recursive-guillotine", rotation: "allow-reviewed-90", strategy: "bounded-deterministic-best-fit", limits: { maxWork: 1000000, maxComponents: 1000, maxSheets: 1000, strategies: 8 } });
export function rectangularTestSource(parts: TestPart[]): FurnitureResult {
  const components: PanelComponent[] = parts.map((p, i) => ({ kind: "panel", id: `illustrative/panel-${String(i + 1).padStart(4, "0")}`, assemblyId: "illustrative", name: `Illustrative panel ${i + 1}`, quantity: 1, position: { x: 0, y: i * 2000, z: 0 }, materialId: p.material ?? "invented-mfc", thickness: p.t ?? 18, thicknessAxis: "z", dimensions: { x: p.u, y: p.v, z: p.t ?? 18 } }));
  return { specificationRevision: fingerprint({ policy: "illustrative-rectangular-source-1", parts }), assemblies: [{ id: "illustrative", parentId: null, name: "Illustrative test demand", position: { x: 0, y: 0, z: 0 }, componentIds: components.map(p => p.id) }], components, bom: generateFurnitureBOM(components), issues: [], geometryValid: true, assumptionsVerified: false, manufacturingReady: false };
}
export function planningFixture(parts: TestPart[] = [{ u: 600, v: 400 }], sheetU = 1220, sheetV = 2440, suppliedSource?: FurnitureResult, sharedProjectProfile = false): PlanningJobInputs {
  return preparePlanningInputs(planningPreparationFixture(parts,sheetU,sheetV,suppliedSource,sharedProjectProfile));
}
export function planningPreparationFixture(parts: TestPart[] = [{ u: 600, v: 400 }], sheetU = 1220, sheetV = 2440, suppliedSource?: FurnitureResult, sharedProjectProfile = false): PlanningPreparationInputs {
  const source = suppliedSource ?? rectangularTestSource(parts), projectId = "illustrative-planning-project";
  const document = createPanelManufacturingDocument(source), config: ProcessConfiguration = { schemaVersion: 1, assignments: [] };
  const stocks: PlanningStock[] = [];
  const profiles = new Map<string, ReturnType<typeof processProfileReference>>();
  for (const [index, p] of source.components.filter(p => p.kind === "panel").entries()) {
    if (p.kind !== "panel") continue;
    const prep = parts[index]?.preparation ?? 0, key = `${p.materialId}-${p.thickness}`, profileKey = `${key}-${prep}`;
    const material: CatalogueEntry = { id: key, version: 1, name: `Invented MFC ${key}`, kind: "material", owner: { kind: "project", id: projectId }, syntheticExample: true,
      specification: { status: "provisional", reason: "Illustrative fixture only", value: { kind: "material", stockMaterialId: p.materialId, nominalThicknessMm: p.thickness, grade: null, manufacturerCodes: [], supplierCodes: [] } } };
    const materialRef = catalogueReference("illustrative-library", material);
    if (!profiles.has(profileKey)) {
      const draft: ProcessProfileDraft = { id: `illustrative-process-${profileKey}`, version: 1, name: "Invented explicit unchanged-face MFC process", description: "Illustrative only", owner: material.owner, material: materialRef, materialSystemId: "invented-prefaced-mfc", rawStockThicknessMm: known(p.thickness), source: { kind: "illustrative", reference: "Invented fixture process", revision: "1" }, evidence: [], unchangedFaces: true,
        edges: Object.fromEntries(EDGE_KEYS.map(e => [e, { treatment: "none", product: null, buildUp: known(0), preparation: known(e === "u-min" ? prep : 0), buildRange: { min: 0, max: 10 }, preparationRange: { min: 0, max: 10 } }])) as ProcessProfileDraft["edges"] };
      profiles.set(profileKey, processProfileReference("illustrative-library", buildProcessProfile(draft)));
    }
    config.assignments.push({ scope: { kind: "individual", key: p.id, componentIds: [p.id] }, profile: profiles.get(profileKey)!, overrides: [], engineeringRevision: source.specificationRevision });
    const r = document.panels.find(r => r.componentId === p.id)!;
    r.material = proposed({ catalogue: materialRef, stockMaterialId: p.materialId, description: material.name, grade: proposed(null, "Illustrative no grade"), manufacturerCodes: [] }, "Illustrative MFC");
    r.grain = proposed({ direction: "non-directional" }, "Explicit illustrative choice");
    r.stockOrientation = proposed({ kind: "non-directional" }, "Explicit illustrative choice");
    r.grainMatching = proposed({ kind: "independent" }, "Explicit illustrative choice");
    r.otherRequirements = proposed([], "Explicit illustrative empty constraint list");
    r.faces.forEach(f => { f.requirements = proposed(plainFace(), "Illustrative face"); f.finish = proposed({ kind: "none" }, "Explicit pre-faced unchanged face"); });
    r.edges.forEach(e => { e.treatment = proposed({ kind: "none" }, "Explicit untreated edge"); });
    if (!stocks.some(s => s.identity.id === key)) stocks.push({ identity: { id: key, version: 1, fingerprint: `illustrative-stock-${key}-v1` }, material: materialRef, stockReference: `locally-configured-illustrative/${key}`, sheetU, sheetV, thickness: p.thickness, grainAxis: "non-directional", grainSense: "either", faces: { a: plainFace(), b: plainFace() }, availability: { mode: "unrestricted-planning" }, provenance: { kind: "illustrative", reference: "Locally invented planning format; no supplier claim", revision: "1" }, verification: "unverified-planning-input" });
  }
  if (sharedProjectProfile) {
    if (profiles.size !== 1) throw new Error("Shared illustrative default requires one exact common process/material/thickness.");
    config.assignments = [{ ...config.assignments[0], scope: { kind: "project", key: "default", componentIds: source.components.filter(p => p.kind === "panel").map(p => p.id) } }];
  }
  const selections=document.panels.map(p=>({occurrenceId:p.componentId,stockId:stocks.find(s=>p.material.status!=="unassigned"&&fingerprint(s.material)===fingerprint(p.material.value.catalogue))!.identity.id,rotations:[0,90] as (0|90)[],activeFace:"a" as const,source:{kind:"illustrative" as const,reference:"Explicit invented layout review",revision:"1"}}));
  return {source, document, config, projectId, stocks, settings:testSettings(), selections, exclusions:[]};
}
export function refreshFixture(f: PlanningJobInputs): void {
  f.projection = createAppliedManufacturingProjection(f.source, f.document, f.config, f.projectId);
  const a = assemblePlanningCandidates(f.source, f.document, f.config, f.projectId, f.projection);
  f.reviews = f.reviews.filter(r => a.candidates.some(c => c.exactOccurrenceIds[0] === r.occurrenceId)).map(r => ({ ...r, appliedSourceIdentity: f.projection.sourceIdentity, inputFingerprint: a.candidates.find(c => c.exactOccurrenceIds[0] === r.occurrenceId)!.inputFingerprint }));
}
export const referencePlanningFixture = () => planningFixture([], 1800, 2400, generateFurniture(createDemoChestSpecification()));
