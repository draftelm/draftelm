/** NON-PRODUCTION examples. No supplier properties or company approvals. */
import { catalogueReference, catalogueSnapshotFingerprint } from "../src/manufacturing/catalogue";
import { EDGE_KEYS, panelEdgeId, panelFaceId } from "../src/manufacturing/topology";
import type { CatalogueEntry } from "../src/manufacturing/catalogue";
import type { DimensionCalculationInput, DimensionRule, Requirement } from "../src/manufacturing/dimensions/contracts";

export const known = <T>(value: T): Requirement<T> => ({ state: "known", value });
export const missing = <T>(reason = "Illustrative value not supplied"): Requirement<T> => ({ state: "missing", reason });
export function illustrativeDimensionInput(): DimensionCalculationInput {
  const material: CatalogueEntry = { id: "EXAMPLE-board", version: 1, name: "NON-PRODUCTION board", kind: "material", owner: { kind: "project", id: "EXAMPLE" }, syntheticExample: true, specification: { status: "provisional", reason: "Arithmetic fixture only", value: { kind: "material", stockMaterialId: "EXAMPLE-stock", nominalThicknessMm: 18, manufacturerCodes: [], supplierCodes: [] } } };
  const edge: CatalogueEntry = { ...material, id: "EXAMPLE-edge", name: "NON-PRODUCTION edge", kind: "edge-treatment", specification: { status: "provisional", reason: "Arithmetic fixture only", value: { kind: "edge-treatment", treatmentKind: "edge-band", nominalThicknessMm: 2, manufacturerCodes: [], supplierCodes: [] } } };
  const id = "EXAMPLE/panel", processPin = { id: "EXAMPLE-process", version: 1, fingerprint: "EXAMPLE-profile-subject" };
  const applicability = { materialSystemId: "EXAMPLE-system", stockMaterialId: "EXAMPLE-stock", materialPin: { id: material.id, version: material.version, fingerprint: catalogueSnapshotFingerprint(material) }, convention: "finished-envelope" as const };
  const rule: DimensionRule = { pin: { id: "EXAMPLE-rule", version: 1, fingerprint: "EXAMPLE-rule-subject" }, source: { kind: "illustrative", reference: "tests/manufacturingDimensionFixtures.ts", revision: "1" }, approval: { status: "illustrative", reason: "Not authorised for manufacture" }, applicability, units: "mm", operation: "blank-preparation", effectKey: "blank-preparation:u", from: "prepared-substrate", to: "initial-cutting-blank", target: { kind: "axis", axis: "u" }, parameters: [{ name: "total-axis-allowance", value: known(0), units: "mm" }], semantics: "material-removal-allowance" };
  return {
    contractVersion: "manufacturing-dimensions-proposal-1", units: "mm",
    binding: { projectId: "EXAMPLE", occurrenceId: id, assemblyId: "EXAMPLE", sourceBomId: "EXAMPLE-bom", manufacturingVariantId: "EXAMPLE-variant", engineeringRevision: "EXAMPLE-revision", appliedSpecificationFingerprint: "EXAMPLE-applied", sourceSnapshot: "EXAMPLE-source" },
    nominal: { u: 600, v: 400, t: 18 }, convention: known("finished-envelope"),
    frame: { orientation: { u: { axis: "x", sign: 1 }, v: { axis: "y", sign: 1 }, normal: { axis: "z", sign: 1 } }, edges: Object.fromEntries(EDGE_KEYS.map(key => [key, { edgeId: panelEdgeId(id, key), affects: key.startsWith("u") ? "u" : "v" }])) as DimensionCalculationInput["frame"]["edges"], faces: { a: panelFaceId(id, "a"), b: panelFaceId(id, "b") } },
    material: known({ stockMaterialId: "EXAMPLE-stock", materialSystemId: "EXAMPLE-system", product: catalogueReference("EXAMPLE-library", material) }),
    rawStockThicknessMm: known(18), finishedThicknessMm: known(18),
    edges: Object.fromEntries(EDGE_KEYS.map(key => [key, { treatment: "none", product: known(catalogueReference("EXAMPLE-library", edge)), nominalProductThicknessMm: known(2), effectiveBuildUpMm: known(0), stripWidthMm: known(23), thicknessOverhangMm: known(5) }])) as DimensionCalculationInput["edges"],
    surfaceTreatments: { a: known({ product: null, dimensionalRule: rule.pin }), b: known({ product: null, dimensionalRule: rule.pin }) }, grain: known({ direction: "transverse", sense: "either" }),
    process: known({ pin: processPin, owner: { kind: "project", id: "EXAMPLE" }, applicability, source: rule.source, approval: rule.approval, rules: [rule], incompatibleRuleIds: [] }), expectedProcessPin: known(processPin), overrides: [],
    precision: { calculation: "binary64-no-intermediate-rounding", displayDecimalPlaces: 2 },
  };
}

/** Test-only one-step family: finished = prepared + outside edge build-ups;
 * blank = prepared + TOTAL in-plane removal allowances. No pre-milling or
 * finishing is modelled. Reject other conventions/operations rather than guess. */
export function illustrativeRectangle(input: DimensionCalculationInput, allowance: { u: number; v: number }) {
  if (input.process.state !== "known" || input.convention.state !== "known" || input.convention.value === "construction-reference") throw new Error("Unsupported illustrative convention/profile");
  const builds = Object.fromEntries(EDGE_KEYS.map(k => { const edge = input.edges[k]; if (edge.treatment === "unknown" || edge.effectiveBuildUpMm.state !== "known") throw new Error("Unknown effective build-up"); const n = edge.effectiveBuildUpMm.value; if (!Number.isFinite(n) || n < 0 || edge.treatment === "none" && n !== 0) throw new Error("Invalid build-up"); return [k, n]; })) as Record<typeof EDGE_KEYS[number], number>;
  if (![input.nominal.u, input.nominal.v, input.nominal.t].every(n => Number.isFinite(n) && n > 0) || ![allowance.u, allowance.v].every(n => Number.isFinite(n) && n >= 0)) throw new Error("Invalid dimensions/allowances");
  const du = builds["u-min"] + builds["u-max"], dv = builds["v-min"] + builds["v-max"];
  const prepared = input.convention.value === "prepared-substrate" ? { ...input.nominal } : { u: input.nominal.u - du, v: input.nominal.v - dv, t: input.nominal.t };
  if (prepared.u <= 0 || prepared.v <= 0) throw new Error("Impossible prepared substrate");
  const finished = { u: prepared.u + du, v: prepared.v + dv, t: prepared.t };
  const blank = { u: prepared.u + allowance.u, v: prepared.v + allowance.v, t: prepared.t };
  if (![finished.u, finished.v, blank.u, blank.v].every(Number.isFinite)) throw new Error("Nonfinite result");
  return { label: "ILLUSTRATIVE ONLY — NOT FOR MANUFACTURE" as const, prepared, finished, blank, manufacturingReady: false as const, cuttingEligible: false as const };
}
