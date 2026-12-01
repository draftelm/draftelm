/** Explicit arithmetic fixtures only. No real supplier facts/company authority. */
import { EDGE_KEYS } from "../src/manufacturing/topology";
import { catalogueReference } from "../src/manufacturing/catalogue";
import { dimensionProfileFingerprint, dimensionRuleFingerprint, MFC_SEQUENCE } from "../src/manufacturing/dimensions/engine";
import type { DimensionCalculationInput, DimensionRule } from "../src/manufacturing/dimensions/contracts";
import { illustrativeDimensionInput, known, missing } from "./manufacturingDimensionFixtures";

export function repinDimensionFixture(input: DimensionCalculationInput): void {
  if (input.process.state !== "known" || input.supportedConstruction?.state !== "known") throw new Error("Fixture profile required");
  const p = input.process.value;
  for (const r of p.rules) r.pin.fingerprint = dimensionRuleFingerprint(r);
  for (const face of ["a", "b"] as const) {
    const rule = p.rules.find(r => r.target.kind === "face" && r.target.face === face)!;
    input.surfaceTreatments[face] = known({ product: null, dimensionalRule: rule.pin });
  }
  p.pin.fingerprint = dimensionProfileFingerprint(p);
  input.expectedProcessPin = known(structuredClone(p.pin));
  input.supportedConstruction.value.expectedRulePins = p.rules.map(r => structuredClone(r.pin));
}
export function mfcDimensionFixture(finished = { u: 600, v: 400, t: 18 }, build = [0, 0, 0, 0], removal = [0, 0, 0, 0]): DimensionCalculationInput {
  const input = illustrativeDimensionInput();
  if (input.process.state !== "known") throw new Error("Fixture profile required");
  const p = input.process.value, template = p.rules[0];
  if (input.material.state === "known" && finished.t !== 18) {
    const entry = structuredClone(input.material.value.product.entry);
    if (entry.specification.status === "unassigned" || entry.specification.value.kind !== "material") throw new Error("Fixture material required");
    entry.id = `EXAMPLE-board-${finished.t}mm`; entry.specification.value.nominalThicknessMm = finished.t;
    input.material.value.product = catalogueReference("EXAMPLE-library", entry);
    p.applicability.materialPin = { id: entry.id, version: entry.version, fingerprint: input.material.value.product.fingerprint };
    template.applicability = p.applicability;
  }
  input.nominal = { ...finished };
  input.rawStockThicknessMm = known(finished.t); input.finishedThicknessMm = known(finished.t);
  p.supportedFamily = { id: "rectangular-prefaced-mfc-1", sequence: MFC_SEQUENCE, thickness: "unchanged" };
  input.supportedConstruction = known({ family: "rectangular-prefaced-mfc-1", geometry: "rectangular", materialFamily: "pre-faced-mfc", conventionSource: template.source,
    sourceDimensionsMm: { x: finished.u, y: finished.v, z: finished.t }, thicknessAxis: "z", expectedRulePins: [], faceConstraint: known({ active: "a", reversalAllowed: false }), allowedRotations: known([0, 180]) });
  EDGE_KEYS.forEach((edge, i) => {
    input.edges[edge].treatment = build[i] === 0 ? "none" : "specified";
    input.edges[edge].effectiveBuildUpMm = known(build[i]);
    if (!build[i]) input.edges[edge].product = missing("Explicit untreated edge has no product");
  });
  const makeRule = (kind: "preparation" | "build-up", index: number): DimensionRule => {
    const edge = EDGE_KEYS[index], treatment = input.edges[edge];
    return { ...structuredClone(template), pin: { id: `EXAMPLE-${kind}-${edge}`, version: 1, fingerprint: "pending" },
      operation: kind === "preparation" ? "pre-milling" : "edge-application", effectKey: `${kind}:${edge}`,
      from: kind === "preparation" ? "initial-cutting-blank" : "prepared-substrate", to: kind === "preparation" ? "prepared-substrate" : "required-finished",
      target: { kind: "edge", edge }, semantics: kind === "preparation" ? "material-removal-allowance" : "outside-effective-build-up",
      parameters: [{ name: kind === "preparation" ? "preparation-removal-mm" : "effective-build-up-mm", value: known(kind === "preparation" ? removal[index] : build[index]), units: "mm", supportedRangeMm: { min: 0, max: 1000 } }],
      supportedEdge: treatment.treatment === "none" ? { treatment: "none", product: null } : { treatment: "edge-band", product: treatment.product.state === "known" ? treatment.product.value : null },
    };
  };
  p.rules = [...EDGE_KEYS.map((_, i) => makeRule("preparation", i)), ...EDGE_KEYS.map((_, i) => makeRule("build-up", i)), ...(["a", "b"] as const).map(face => ({
    ...structuredClone(template), pin: { id: `EXAMPLE-face-${face}`, version: 1, fingerprint: "pending" }, operation: "surface-finishing" as const, effectKey: `unchanged-face:${face}`,
    from: "prepared-substrate" as const, to: "required-finished" as const, target: { kind: "face" as const, face }, semantics: "outside-effective-build-up" as const,
    parameters: [{ name: "face-build-up-mm", value: known(0), units: "mm" as const, supportedRangeMm: { min: 0, max: 0 } }],
  }))];
  repinDimensionFixture(input);
  return input;
}
export const dimensionCases = [
  { name: "A", finished: { u: 896, v: 200, t: 18 }, build: [2, 2, 2, 2], removal: [.5, .5, .5, .5], prepared: { u: 892, v: 196, t: 18 }, blank: { u: 893, v: 197, t: 18 } },
  { name: "B", finished: { u: 600, v: 400, t: 18 }, build: [0, 0, 0, 0], removal: [0, 0, 0, 0], prepared: { u: 600, v: 400, t: 18 }, blank: { u: 600, v: 400, t: 18 } },
  { name: "C", finished: { u: 600, v: 400, t: 18 }, build: [2, 0, 0, 0], removal: [.5, 0, 0, 0], prepared: { u: 598, v: 400, t: 18 }, blank: { u: 598.5, v: 400, t: 18 } },
  { name: "D", finished: { u: 600, v: 400, t: 18 }, build: [2, 1, .8, 0], removal: [.5, .25, .2, 0], prepared: { u: 597, v: 399.2, t: 18 }, blank: { u: 597.75, v: 399.4, t: 18 } },
];
