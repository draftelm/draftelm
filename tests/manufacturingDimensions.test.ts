import assert from "node:assert/strict";
import test from "node:test";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelTopology, EDGE_KEYS, grainWorldDirection, panelFaceId } from "../src/manufacturing/topology";
import { panelFaceView } from "../src/manufacturing/panelView";
import { validateDimensionContract, validateDimensionStageResult } from "../src/manufacturing/dimensions/validation";
import { illustrativeDimensionInput, illustrativeRectangle, known, missing } from "./manufacturingDimensionFixtures";
import type { DimensionCalculationInput, DimensionDiagnosticCode } from "../src/manufacturing/dimensions/contracts";

const codes = (i: DimensionCalculationInput) => validateDimensionContract(i, i.binding).diagnostics.map(d => d.code);
for (const [name, edges, expected] of [
  ["no edging", [0, 0, 0, 0], [600, 400]],
  ["one edged side", [2, 0, 0, 0], [598, 400]],
  ["two opposite edges", [2, 2, 0, 0], [596, 400]],
  ["four edges", [2, 2, 2, 2], [596, 396]],
  ["mixed effective build-ups", [0.8, 2, 1, 1.5], [597.2, 397.5]],
] as const) test(`NON-PRODUCTION ${name}: opposing edge normal controls axis`, () => {
  const input = illustrativeDimensionInput();
  EDGE_KEYS.forEach((key, i) => { input.edges[key].treatment = edges[i] ? "specified" : "none"; input.edges[key].effectiveBuildUpMm = known(edges[i]); });
  const r = illustrativeRectangle(input, { u: 0, v: 0 });
  assert.deepEqual([r.prepared.u, r.prepared.v], expected);
  assert.deepEqual(r.finished, input.nominal); assert.deepEqual(r.blank, r.prepared);
  assert.equal(r.cuttingEligible, false); assert.equal(r.manufacturingReady, false);
});
test("NON-PRODUCTION explicit positive blank allowance differs from effective build-up and strip width", () => {
  const input = illustrativeDimensionInput(); input.edges["u-min"].treatment = "specified"; input.edges["u-min"].effectiveBuildUpMm = known(0.8);
  const r = illustrativeRectangle(input, { u: 3, v: 1 });
  assert.deepEqual(r.blank, { u: 602.2, v: 401, t: 18 });
  input.edges["u-min"].stripWidthMm = known(50);
  assert.deepEqual(illustrativeRectangle(input, { u: 3, v: 1 }), r);
});
test("NON-PRODUCTION substrate convention preserves nominal substrate and grows finished envelope", () => {
  const input = illustrativeDimensionInput(); input.convention = known("prepared-substrate");
  input.edges["v-max"].treatment = "specified"; input.edges["v-max"].effectiveBuildUpMm = known(2);
  const r = illustrativeRectangle(input, { u: 0, v: 0 });
  assert.deepEqual(r.prepared, input.nominal); assert.equal(r.finished.v, 402);
});
test("NON-PRODUCTION unknowns and impossible substrate never become zero or a cut", () => {
  const input = illustrativeDimensionInput(); input.edges["u-min"].effectiveBuildUpMm = missing();
  assert.throws(() => illustrativeRectangle(input, { u: 0, v: 0 }), /Unknown/);
  input.edges["u-min"].treatment = "specified"; input.edges["u-min"].effectiveBuildUpMm = known(600);
  assert.throws(() => illustrativeRectangle(input, { u: 0, v: 0 }), /Impossible/);
  input.process = missing(); assert.throws(() => illustrativeRectangle(input, { u: 0, v: 0 }), /profile/);
});
test("NON-PRODUCTION precision retains fractional intermediate values independently from display", () => {
  const input = illustrativeDimensionInput(); input.nominal.u = 600.123456;
  input.edges["u-min"].treatment = "specified"; input.edges["u-min"].effectiveBuildUpMm = known(0.234567);
  const r = illustrativeRectangle(input, { u: 0.345678, v: 0 });
  assert(Math.abs(r.blank.u - 600.234567) < 1e-10); assert.notEqual(r.blank.u, Number(r.blank.u.toFixed(2)));
});
for (const [name, edit, expected] of [
  ["material unknown", i => { i.material = missing(); }, "unknown-material"],
  ["edge nominal thickness unknown", i => { i.edges["u-min"].treatment = "specified"; i.edges["u-min"].nominalProductThicknessMm = missing(); }, "unknown-edge-thickness"],
  ["effective build-up unknown", i => { i.edges["u-min"].treatment = "specified"; i.edges["u-min"].effectiveBuildUpMm = missing(); }, "unknown-effective-build-up"],
  ["convention missing", i => { i.convention = missing(); }, "missing-convention"],
  ["profile missing", i => { i.process = missing(); }, "missing-profile"],
  ["illustrative approval", () => {}, "unapproved-rule"],
  ["material incompatibility", i => { if (i.process.state === "known") i.process.value.applicability.stockMaterialId = "another-stock"; }, "incompatible-process"],
  ["edge map ambiguity", i => { i.frame.edges["u-min"].affects = "v"; }, "ambiguous-edge-mapping"],
  ["source missing", i => { if (i.process.state === "known") i.process.value.rules[0].source.reference = ""; }, "missing-source"],
  ["stale process pin", i => { if (i.expectedProcessPin.state === "known") i.expectedProcessPin.value = { ...i.expectedProcessPin.value, version: 2 }; }, "stale-version"],
  ["duplicate allowance effect", i => { if (i.process.state === "known") i.process.value.rules.push(structuredClone(i.process.value.rules[0])); }, "conflicting-allowances"],
  ["unsupported operation", i => { if (i.process.state === "known") i.process.value.rules[0].semantics = "unsupported"; }, "incompatible-process"],
  ["invalid rule version", i => { if (i.process.state === "known") i.process.value.rules[0].pin.version = 0; }, "stale-version"],
  ["unknown surface finish", i => { i.surfaceTreatments.a = missing(); }, "unresolved-requirement"],
] satisfies [string, (i: DimensionCalculationInput) => void, DimensionDiagnosticCode][]) test(`preflight blocks ${name} with actionable exact-occurrence diagnostic`, () => {
  const i = illustrativeDimensionInput(); edit(i);
  const result = validateDimensionContract(i, i.binding);
  assert(result.diagnostics.some(d => d.code === expected && d.occurrenceId === i.binding.occurrenceId && d.action && d.path));
  assert.equal(result.productionEligibility, "blocked-architecture-only"); assert.equal(result.manufacturingReady, false);
});
test("preflight reports mutually incompatible rules and explicit zero stays known", () => {
  const i = illustrativeDimensionInput(); assert(i.process.state === "known"); const p = i.process.value;
  const second = structuredClone(p.rules[0]); second.pin.id = "EXAMPLE-second"; second.effectKey = "another-effect";
  p.rules.push(second); p.incompatibleRuleIds = [[p.rules[0].pin.id, second.pin.id]];
  assert(codes(i).includes("incompatible-process")); assert(!codes(i).includes("invalid-number"));
});
test("preflight rejects conflicting override targets and stale binding", () => {
  const i = illustrativeDimensionInput(); assert(i.process.state === "known"); const r = i.process.value.rules[0];
  const override = { id: "EXAMPLE-override", replacesRule: r.pin, replacement: structuredClone(r), approval: r.approval, binding: i.binding };
  i.overrides = [override, structuredClone(override)]; assert(codes(i).includes("conflicting-overrides"));
  assert(validateDimensionContract(i, { ...i.binding, engineeringRevision: "changed" }).diagnostics.some(d => d.code === "stale-binding"));
});
test("consistent approval-shaped assertions remain blocked by architecture boundary", () => {
  const i = illustrativeDimensionInput(); assert(i.process.state === "known");
  const p = i.process.value;
  p.approval = { status: "authorised", authorityRef: "EXAMPLE-assertion-only", evidenceRefs: ["EXAMPLE"], subjectFingerprint: p.pin.fingerprint };
  p.rules[0].approval = { ...p.approval, subjectFingerprint: p.rules[0].pin.fingerprint };
  const r = validateDimensionContract(i, i.binding); assert.equal(r.contractConsistent, true); assert.equal(r.productionEligibility, "blocked-architecture-only");
});
for (const n of [NaN, Infinity, -Infinity, -1, 0]) test(`preflight rejects invalid physical dimension ${n}`, () => {
  const i = illustrativeDimensionInput(); i.nominal.u = n;
  assert(codes(i).includes("invalid-number")); assert.equal(validateDimensionStageResult({ u: n, v: 400, t: 18 }), false);
});
for (const n of [NaN, Infinity, -1]) test(`preflight rejects invalid allowance ${n}`, () => {
  const i = illustrativeDimensionInput(); assert(i.process.state === "known"); i.process.value.rules[0].parameters[0].value = known(n);
  assert(codes(i).includes("invalid-number")); assert.throws(() => illustrativeRectangle(i, { u: n, v: 0 }));
});
for (const [label, orientation] of [
  ["rotated", { u: { axis: "y", sign: 1 }, v: { axis: "x", sign: -1 }, normal: { axis: "z", sign: 1 } }],
  ["mirrored", { u: { axis: "x", sign: -1 }, v: { axis: "y", sign: 1 }, normal: { axis: "z", sign: 1 } }],
  ["flipped", { u: { axis: "x", sign: 1 }, v: { axis: "y", sign: 1 }, normal: { axis: "z", sign: -1 } }],
] satisfies [string, DimensionCalculationInput["frame"]["orientation"]][]) test(`NON-PRODUCTION ${label}: physical edges and transverse grain survive A/B quarter turns`, () => {
  const source = generateFurniture(createDemoChestSpecification()); const p = source.components.find(p => p.kind === "panel" && p.id === "chest/drawer-1/front")!; assert(p.kind === "panel");
  const t = createPanelTopology(p, orientation); assert.equal(t.faces[0].id, panelFaceId(p.id, "a"));
  assert.deepEqual(grainWorldDirection(t, { direction: "transverse", sense: "positive" }), { x: 0, y: 0, z: 0, [orientation.v.axis]: orientation.v.sign });
  for (const face of ["a", "b"] as const) for (const rotation of [0, 90, 180, 270] as const) assert.deepEqual(Object.values(panelFaceView(t, face, rotation).sides).map(e => e.id).sort(), t.edges.map(e => e.id).sort());
  const i = illustrativeDimensionInput(); i.frame.orientation = orientation;
  const before = structuredClone(i); illustrativeRectangle(i, { u: 0, v: 0 }); assert.deepEqual(i, before);
});
