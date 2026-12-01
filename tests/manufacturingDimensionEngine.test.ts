import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelTopology, EDGE_KEYS, grainWorldDirection, panelEdgeId, panelFaceId } from "../src/manufacturing/topology";
import { catalogueReference } from "../src/manufacturing/catalogue";
import { calculateManufacturingDimensions as calculate, dimensionArithmeticAgrees, dimensionRuleFingerprint, MFC_SEQUENCE } from "../src/manufacturing/dimensions/engine";
import { assessNestingEligibility } from "../src/manufacturing/dimensions/eligibility";
import type { DimensionCalculationInput as Input, DimensionCalculationOutput, Requirement } from "../src/manufacturing/dimensions/contracts";
import { known, missing } from "./manufacturingDimensionFixtures";
import { dimensionCases, mfcDimensionFixture, repinDimensionFixture } from "./manufacturingDimensionEngineFixtures";

const value = <T>(r: Requirement<T>): T => { assert.equal(r.state, "known", JSON.stringify(r)); if (r.state !== "known") throw new Error("unresolved"); return r.value; };
const profile = (i: Input) => value(i.process);
const construction = (i: Input) => { assert(i.supportedConstruction); return value(i.supportedConstruction); };
const result = (i: Input) => calculate(i, i.binding);
const blocked = (o: DimensionCalculationOutput) => { assert.equal(o.cuttingBlank.state, "unresolved"); assert.equal(o.cuttingEligibility.status, "blocked"); assert.equal(o.manufacturingReady, false); };
for (const c of dimensionCases) test(`5B illustrative fixture ${c.name}: independent expected finished, prepared and initial cut`, () => {
  const i = mfcDimensionFixture(c.finished, c.build, c.removal), before = structuredClone(i), o = result(i);
  assert.deepEqual(value(o.finished), c.finished); assert.deepEqual(value(o.preparedSubstrate), c.prepared); assert.deepEqual(value(o.cuttingBlank), c.blank);
  assert.equal(o.calculation, "illustrative"); assert.equal(o.approval.status, "unverified"); assert.equal(o.cuttingEligibility.status, "blocked");
  assert.equal(o.manufacturingReady, false); assert.equal(o.projectRelease, "not-released"); assert.deepEqual(o.sequence, MFC_SEQUENCE);
  assert.equal(o.contributions.length, 8); assert.equal(o.rules.length, 10); assert.equal(o.compatibilitySignature.state, "known");
  EDGE_KEYS.forEach((edge, n) => { assert.equal(value(o.perEdge[edge].effectiveBuildUpMm), c.build[n]); assert.equal(value(o.perEdge[edge].preparationRemovalMm), c.removal[n]);
    const effects = o.contributions.filter(e => e.edge === edge); assert.equal(effects[0].deltaMm, -c.removal[n]); assert.equal(effects[1].deltaMm, c.build[n]); assert(effects.every(e => e.axis === (n < 2 ? "u" : "v"))); });
  assert.deepEqual(i, before); assert.deepEqual(o, result(i));
  const admission = assessNestingEligibility(o, i, i.binding, missing()); assert.equal(admission.component.state, "unresolved"); assert(admission.reasons.some(r => /Illustrative/.test(r)));
});
for (const [name, edit] of [
  ["missing material", i => { i.material = missing(); }],
  ["missing profile", i => { i.process = missing(); }],
  ["missing convention", i => { i.convention = missing(); }],
  ["legacy construction not opted in", i => { delete i.supportedConstruction; }],
  ["prepared substrate convention", i => { i.convention = known("prepared-substrate"); }],
  ["unknown physical treatment", i => { i.edges["u-min"].treatment = "unknown"; }],
  ["missing build-up", i => { i.edges["u-min"].effectiveBuildUpMm = missing(); }],
  ["mismatched thickness", i => { i.rawStockThicknessMm = known(19); }],
  ["contradictory finished thickness", i => { i.finishedThicknessMm = known(17); }],
  ["unspecified raw thickness", i => { i.rawStockThicknessMm = missing(); }],
  ["unspecified finished thickness", i => { i.finishedThicknessMm = missing(); }],
  ["wrong source-axis dimensions", i => { construction(i).sourceDimensionsMm.x = 400; }],
  ["wrong thickness axis", i => { construction(i).thicknessAxis = "x"; }],
  ["blank occurrence identity", i => { i.binding.occurrenceId = ""; }],
  ["wrong edge occurrence", i => { i.frame.edges["u-min"].edgeId = panelEdgeId("other", "u-min"); }],
  ["wrong edge axis", i => { i.frame.edges["v-min"].affects = "u"; }],
  ["wrong face identity", i => { i.frame.faces.a = panelFaceId("other", "a"); }],
  ["non-distinct axes", i => { i.frame.orientation.u.axis = "y"; }],
  ["missing sequence", i => { delete profile(i).supportedFamily; }],
  ["stale process version", i => { profile(i).pin.version++; }],
  ["stale rule definition", i => { profile(i).rules[0].parameters[0].value = known(.5); }],
  ["stale rule pin", i => { construction(i).expectedRulePins[0].version++; }],
  ["stale face rule", i => { value(i.surfaceTreatments.a).dimensionalRule = { id: "stale", version: 1, fingerprint: "stale" }; }],
  ["wrong effective versus rule", i => { i.edges["u-min"].effectiveBuildUpMm = known(3); }],
  ["invalid display precision", i => { i.precision.displayDecimalPlaces = 7; }],
] satisfies [string, (i: Input) => void][]) test(`5B blocks ${name}`, () => {
  const i = mfcDimensionFixture(undefined, [2, 0, 0, 0]); edit(i); const o = result(i); blocked(o); assert(o.unresolved.length);
});
for (const [name, edit] of [
  ["duplicate prep under different ID/effect", i => { const r = structuredClone(profile(i).rules[0]); r.pin.id = "other"; r.effectKey = "other"; profile(i).rules.unshift(r); }],
  ["duplicate edge operation", i => { profile(i).rules.push(structuredClone(profile(i).rules[4])); }],
  ["reversed operation ordering", i => { const p = profile(i); p.rules = [...p.rules.slice(4), ...p.rules.slice(0, 4)]; }],
  ["missing preparation rule", i => { profile(i).rules.shift(); }],
  ["missing build-up rule", i => { profile(i).rules.splice(4, 1); }],
  ["missing unchanged face rule", i => { profile(i).rules.pop(); }],
  ["sheet trim as component operation", i => { profile(i).rules[0].operation = "trimming"; }],
  ["saw kerf parameter", i => { profile(i).rules[0].parameters[0].name = "saw-kerf-mm"; }],
  ["axis allowance double counting", i => { profile(i).rules[0].target = { kind: "axis", axis: "u" }; }],
  ["face thickness change", i => { profile(i).rules[8].parameters[0].value = known(.2); }],
  ["missing rule range", i => { delete profile(i).rules[0].parameters[0].supportedRangeMm; }],
  ["negative rule range", i => { profile(i).rules[0].parameters[0].supportedRangeMm = { min: -1, max: 1 }; }],
  ["inverted rule range", i => { profile(i).rules[0].parameters[0].supportedRangeMm = { min: 2, max: 1 }; }],
  ["out of range allowance", i => { profile(i).rules[0].parameters[0].value = known(1001); }],
  ["inapplicable rule stock", i => { profile(i).rules[0].applicability.stockMaterialId = "other"; }],
  ["missing edge product applicability", i => { delete profile(i).rules[4].supportedEdge; }],
  ["wrong edge product applicability", i => { profile(i).rules[4].supportedEdge = { treatment: "none", product: null }; }],
  ["unsupported material family", i => { Object.assign(construction(i), { materialFamily: "painted-mdf" }); }],
  ["curved component", i => { Object.assign(construction(i), { geometry: "curved" }); }],
  ["non-rectangular blank", i => { Object.assign(construction(i), { geometry: "polygon" }); }],
  ["solid timber machining", i => { Object.assign(construction(i), { materialFamily: "solid-timber" }); }],
  ["veneering", i => { profile(i).rules[8].operation = "other"; }],
] satisfies [string, (i: Input) => void][]) test(`5B rejects repinned ${name}`, () => {
  const i = mfcDimensionFixture(undefined, [2, 0, 0, 0]); edit(i);
  // Repinning does not make an unsupported semantic family acceptable.
  if (profile(i).rules.some(r => r.target.kind === "face" && r.target.face === "b")) repinDimensionFixture(i);
  blocked(result(i));
});
for (const n of [NaN, Infinity, -Infinity, -1, 0]) test(`5B rejects required dimension ${n} without throwing or fabricating cuts`, () => {
  const i = mfcDimensionFixture(); i.nominal.u = n; construction(i).sourceDimensionsMm.x = n; blocked(result(i));
});
for (const n of [NaN, Infinity, -Infinity, -1]) test(`5B rejects per-edge removal ${n}`, () => {
  const i = mfcDimensionFixture(); profile(i).rules[0].parameters[0].value = known(n); blocked(result(i));
});
test("5B unspecified preparation retains justified finished/prepared stages without inventing a blank", () => {
  const i = mfcDimensionFixture(undefined, [2, 0, 0, 0]); profile(i).rules[0].parameters[0].value = missing(); repinDimensionFixture(i);
  const o = result(i); assert.deepEqual(value(o.finished), i.nominal); assert.deepEqual(value(o.preparedSubstrate), { u: 598, v: 400, t: 18 }); blocked(o);
  assert.equal(o.perEdge["u-min"].preparationRemovalMm.state, "unresolved");
});
test("5B missing profile still permits independently established finished envelope only", () => {
  const i = mfcDimensionFixture(); i.process = missing(); const o = result(i); assert.deepEqual(value(o.finished), i.nominal); assert.equal(o.preparedSubstrate.state, "unresolved"); blocked(o);
});
test("5B two opposing edges and asymmetric explicit preparation use each effect once", () => {
  const i = mfcDimensionFixture(undefined, [2, 2, 0, 0], [.5, .25, 0, 0]); assert.deepEqual(value(result(i).cuttingBlank), { u: 596.75, v: 400, t: 18 });
});
test("5B impossible substrate, binary64 overflow and failed reconstruction are blocked", () => {
  const impossible = mfcDimensionFixture(undefined, [600, 0, 0, 0]); blocked(result(impossible));
  const i = mfcDimensionFixture({ u: 1e308, v: 400, t: 18 }); const p = profile(i);
  p.rules[0].parameters[0].value = known(1e308); p.rules[0].parameters[0].supportedRangeMm = { min: 0, max: 1e308 }; repinDimensionFixture(i); blocked(result(i));
  assert.equal(dimensionArithmeticAgrees(Infinity, Infinity), false);
});
test("5B fractional precision and display formatting never snap internal sizes", () => {
  const i = mfcDimensionFixture({ u: 600.123456, v: 400, t: 18 }, [.234567, 0, 0, 0], [.345678, 0, 0, 0]); const o = result(i);
  assert(dimensionArithmeticAgrees(value(o.cuttingBlank).u, 600.234567)); assert.notEqual(value(o.cuttingBlank).u, Number(value(o.cuttingBlank).u.toFixed(2)));
  i.precision.displayDecimalPlaces = 0; assert.deepEqual(result(i).cuttingBlank, o.cuttingBlank);
});
test("5B nominal edge thickness and roll width never substitute for effective build-up", () => {
  const i = mfcDimensionFixture(undefined, [.8, 0, 0, 0]); const o = result(i); i.edges["u-min"].stripWidthMm = known(99); assert.deepEqual(result(i).cuttingBlank, o.cuttingBlank);
  assert.equal(value(result(i).perEdge["u-min"].effectiveBuildUpMm), .8); assert.equal(value(i.edges["u-min"].nominalProductThicknessMm), 2);
});
test("5B unmodelled lipping and applied face laminates remain unsupported", () => {
  const i = mfcDimensionFixture(undefined, [2, 0, 0, 0]); const e = structuredClone(value(i.edges["u-min"].product).entry);
  assert(e.specification.status !== "unassigned" && e.specification.value.kind === "edge-treatment"); e.specification.value.treatmentKind = "lipping";
  const pin = catalogueReference("EXAMPLE-library", e); i.edges["u-min"].product = known(pin);
  profile(i).rules.filter(r => r.target.kind === "edge" && r.target.edge === "u-min").forEach(r => { r.supportedEdge = { treatment: "edge-band", product: pin }; }); repinDimensionFixture(i); blocked(result(i));
  const j = mfcDimensionFixture(); Object.assign(value(j.surfaceTreatments.a), { product: pin }); blocked(result(j));
});
for (const [name, orientation] of [
  ["rotated", { u: { axis: "y", sign: 1 }, v: { axis: "x", sign: -1 }, normal: { axis: "z", sign: 1 } }],
  ["mirrored", { u: { axis: "x", sign: -1 }, v: { axis: "y", sign: 1 }, normal: { axis: "z", sign: 1 } }],
  ["flipped", { u: { axis: "x", sign: 1 }, v: { axis: "y", sign: 1 }, normal: { axis: "z", sign: -1 } }],
] satisfies [string, Input["frame"]["orientation"]][]) test(`5B ${name} physical frame preserves E1 compensation and grain perpendicular to U`, () => {
  const i = mfcDimensionFixture({ u: 124, v: 400, t: 18 }, [2, 0, 0, 0], [.5, 0, 0, 0]); i.frame.orientation = orientation;
  const spans = { x: 0, y: 0, z: 0 };
  spans[orientation.u.axis] = 124; spans[orientation.v.axis] = 400; spans[orientation.normal.axis] = 18;
  construction(i).sourceDimensionsMm = spans;
  const o = result(i); assert.deepEqual(value(o.cuttingBlank), { u: 122.5, v: 400, t: 18 }); assert.deepEqual(value(i.grain), { direction: "transverse", sense: "either" });
});
test("5B all 29 reference occurrences map source U/V/T without size sorting or geometry changes", () => {
  const source = generateFurniture(createDemoChestSpecification()), before = structuredClone(source); let count = 0;
  for (const panel of source.components) if (panel.kind === "panel") {
    const topology = createPanelTopology(panel), i = mfcDimensionFixture(topology.frame.size, [2, 0, 0, 0], [.5, 0, 0, 0]);
    i.binding.occurrenceId = panel.id; i.binding.assemblyId = panel.assemblyId; i.frame.orientation = topology.frame.orientation;
    i.frame.edges = Object.fromEntries(EDGE_KEYS.map(edge => [edge, { edgeId: panelEdgeId(panel.id, edge), affects: edge.startsWith("u") ? "u" : "v" }])) as Input["frame"]["edges"];
    i.frame.faces = { a: panelFaceId(panel.id, "a"), b: panelFaceId(panel.id, "b") };
    construction(i).sourceDimensionsMm = panel.dimensions; construction(i).thicknessAxis = panel.thicknessAxis;
    // Test-only board variants explicitly match each source thickness. This does
    // not establish that the real project's plywood belongs to the MFC family.
    assert.equal(value(result(i).cuttingBlank).u, topology.frame.size.u - 1.5);
    assert.deepEqual(grainWorldDirection(topology, { direction: "transverse", sense: "positive" }), { x: 0, y: 0, z: 0, [topology.frame.orientation.v.axis]: topology.frame.orientation.v.sign }); count++;
  }
  assert.equal(count, 29); assert.deepEqual(source, before);
});
test("5B same global spans with exchanged local mappings calculate different physical axes", () => {
  const a = mfcDimensionFixture(undefined, [2, 0, 0, 0]); const b = mfcDimensionFixture({ u: 400, v: 600, t: 18 }, [2, 0, 0, 0]);
  b.frame.orientation.u.axis = "y"; b.frame.orientation.v.axis = "x"; construction(b).sourceDimensionsMm = { x: 600, y: 400, z: 18 };
  assert.equal(value(result(a).cuttingBlank).u, 598); assert.equal(value(result(b).cuttingBlank).u, 398);
  assert.notEqual(value(result(a).compatibilitySignature), value(result(b).compatibilitySignature));
});
test("5B approval-shaped strings and inapplicable scope cannot authorise production", () => {
  const i = mfcDimensionFixture(); const p = profile(i);
  p.approval = { status: "authorised", authorityRef: "FABRICATED-TEST-ONLY", evidenceRefs: ["NOT-REAL"], subjectFingerprint: p.pin.fingerprint };
  p.rules.forEach(r => { r.approval = { status: "authorised", authorityRef: "FABRICATED-TEST-ONLY", evidenceRefs: ["NOT-REAL"], subjectFingerprint: r.pin.fingerprint }; });
  const o = result(i); assert.equal(o.calculation, "illustrative"); assert.equal(o.cuttingEligibility.status, "blocked");
  p.rules[0].approval = { ...p.approval, subjectFingerprint: "another-scope" };
  assert(result(i).unresolved.some(d => d.code === "unapproved-rule"));
  assert.equal(assessNestingEligibility(result(i), i, i.binding, missing()).component.state, "unresolved");
});
test("5B unreviewed nonillustrative assertions allow arithmetic but remain unverified", () => {
  const i = mfcDimensionFixture(); const p = profile(i);
  p.source = { kind: "company-process-setting", reference: "TEST-ASSERTION", revision: "1" };
  p.approval = { status: "unreviewed", reason: "Test assertion without authority" };
  p.rules.forEach(r => { r.source = p.source; r.approval = p.approval; }); construction(i).conventionSource = p.source;
  if (i.material.state === "known") { const e = structuredClone(i.material.value.product.entry); e.syntheticExample = false; i.material.value.product = catalogueReference("EXAMPLE-library", e);
    p.applicability.materialPin.fingerprint = i.material.value.product.fingerprint; p.rules.forEach(r => { r.applicability.materialPin.fingerprint = i.material.state === "known" ? i.material.value.product.fingerprint : ""; }); }
  repinDimensionFixture(i); const o = result(i);
  assert.equal(o.calculation, "calculated-unverified"); assert.equal(o.cuttingEligibility.status, "blocked"); assert.equal(o.approval.status, "unverified");
});
test("5B duplicate overrides and stale replacement scope block numerical cutting", () => {
  const i = mfcDimensionFixture(); const r = profile(i).rules[0];
  const override = { id: "EXAMPLE-override", replacesRule: r.pin, replacement: structuredClone(r), approval: r.approval, binding: i.binding };
  i.overrides = [override, structuredClone(override)]; blocked(result(i)); assert(result(i).unresolved.some(d => d.code === "conflicting-overrides"));
  i.overrides = [{ ...override, binding: { ...i.binding, engineeringRevision: "old" } }]; blocked(result(i));
});
test("5B current applied source revision is required at calculation and nester handoff", () => {
  const i = mfcDimensionFixture(); const current = { ...i.binding, engineeringRevision: "new" }; blocked(calculate(i, current));
  assert(assessNestingEligibility(result(i), i, current, missing()).reasons.some(r => /stale/.test(r)));
});
for (const [label, edit] of [
  ["applied material", i => { value(i.material).materialSystemId = "changed"; }],
  ["edge product", i => { i.edges["u-min"].product = missing(); }],
  ["process parameter", i => { profile(i).rules[0].parameters[0].value = known(.1); repinDimensionFixture(i); }],
  ["rule version", i => { profile(i).rules[0].pin.version++; repinDimensionFixture(i); }],
  ["source geometry", i => { i.nominal.u++; construction(i).sourceDimensionsMm.x++; }],
  ["applied revision", i => { i.binding.appliedSpecificationFingerprint = "changed"; }],
  ["approval assertion", i => { profile(i).approval = { status: "unreviewed", reason: "revoked" }; }],
] satisfies [string, (i: Input) => void][]) test(`5B handoff invalidates changed ${label}`, () => {
  const i = mfcDimensionFixture(undefined, [2, 0, 0, 0]), original = result(i); edit(i);
  const admission = assessNestingEligibility(original, i, i.binding, missing()); assert.equal(admission.component.state, "unresolved"); assert(admission.reasons.some(r => /stale or altered/.test(r)));
});
test("5B compatibility excludes occurrence identity but preserves process, face, grain and material meaning", () => {
  const a = mfcDimensionFixture(undefined, [2, 0, 0, 0], [.5, 0, 0, 0]), original = value(result(a).compatibilitySignature), b = structuredClone(a);
  b.binding.occurrenceId = "EXAMPLE/other"; b.binding.sourceBomId = "other-bom"; b.binding.manufacturingVariantId = "other-variant";
  EDGE_KEYS.forEach(edge => { b.frame.edges[edge].edgeId = panelEdgeId(b.binding.occurrenceId, edge); });
  b.frame.faces = { a: panelFaceId(b.binding.occurrenceId, "a"), b: panelFaceId(b.binding.occurrenceId, "b") };
  assert.equal(value(result(b).compatibilitySignature), original);
  for (const edit of [
    (i: Input) => { i.grain = known({ direction: "longitudinal", sense: "either" }); },
    (i: Input) => { construction(i).faceConstraint = known({ active: "b", reversalAllowed: false }); },
    (i: Input) => { construction(i).allowedRotations = known([0]); },
    (i: Input) => { profile(i).pin.version++; repinDimensionFixture(i); },
  ]) { const changed = structuredClone(a); edit(changed); assert.deepEqual(result(changed).cuttingBlank, result(a).cuttingBlank); assert.notEqual(value(result(changed).compatibilitySignature), original); }
  const sameBlank = mfcDimensionFixture(undefined, [1, 0, 0, 0], [0, 0, 0, 0]);
  const sameBlankOtherProcess = mfcDimensionFixture(undefined, [2, 0, 0, 0], [1, 0, 0, 0]);
  assert.deepEqual(result(sameBlank).cuttingBlank, result(sameBlankOtherProcess).cuttingBlank);
  assert.notEqual(value(result(sameBlank).compatibilitySignature), value(result(sameBlankOtherProcess).compatibilitySignature));
});
for (const [label, edit] of [
  ["unknown grain", i => { i.grain = missing(); }],
  ["unsupported grain", i => { Object.assign(i.grain, { state: "known", value: { direction: "diagonal" } }); }],
  ["missing face constraints", i => { construction(i).faceConstraint = missing(); }],
  ["missing rotations", i => { construction(i).allowedRotations = missing(); }],
  ["duplicate rotations", i => { construction(i).allowedRotations = known([0, 0]); }],
] satisfies [string, (i: Input) => void][]) test(`5B ${label} withholds future compatibility while retaining known arithmetic`, () => {
  const i = mfcDimensionFixture(); edit(i); const o = result(i); assert.equal(o.cuttingBlank.state, "known"); assert.equal(o.compatibilitySignature.state, "unresolved");
  assert.equal(assessNestingEligibility(o, i, i.binding, missing()).component.state, "unresolved");
});
test("5B nester rejects missing/mismatched stock, unsupported grain and forged cached eligibility", () => {
  const i = mfcDimensionFixture(), o = result(i), material = value(i.material).product;
  const stock = known({ identity: { id: "EXAMPLE-stock-sheet", version: 1, fingerprint: "EXAMPLE" }, material, rawThicknessMm: 18,
    source: { kind: "illustrative" as const, reference: "TEST", revision: "1" }, grainAlong: "u" as const });
  const admission = assessNestingEligibility(o, i, i.binding, stock);
  assert(admission.reasons.some(r => /grain/.test(r))); assert(admission.reasons.some(r => /Illustrative stock/.test(r)));
  value(stock).rawThicknessMm = 19; assert(assessNestingEligibility(o, i, i.binding, stock).reasons.some(r => /thickness/.test(r)));
  const forged = structuredClone(o); forged.cuttingEligibility = { status: "eligible", authorisationRef: "FAKE", scopeFingerprint: "FAKE" };
  assert(assessNestingEligibility(forged, i, i.binding, stock).reasons.some(r => /stale or altered/.test(r)));
});
test("5B module remains outside live manufacturing barrel and nominal BOM imports", () => {
  assert(!fs.readFileSync("src/manufacturing/index.ts", "utf8").includes("dimensions/"));
  for (const path of ["src/manufacturing/dimensions/engine.ts", "src/manufacturing/dimensions/eligibility.ts"]) {
    const source = fs.readFileSync(path, "utf8"); assert(!source.includes(".cutSize")); assert(!source.includes("from \"../schedule"));
  }
});
test("5B unknown face change cannot disappear behind partially resolved preparation", () => {
  const i = mfcDimensionFixture(); profile(i).rules[8].parameters[0].value = missing(); repinDimensionFixture(i); blocked(result(i));
});
test("5B loss of a tiny positive substrate during forward reconstruction is rejected", () => {
  const i = mfcDimensionFixture({ u: 1e-20, v: 400, t: 18 }, [0, 0, 0, 0], [1, 0, 0, 0]); blocked(result(i));
  assert.equal(dimensionArithmeticAgrees(0, 1e-20), false);
});
test("5B scoped replacement overrides replace preparation once and preserve the base profile", () => {
  const i = mfcDimensionFixture(), p = profile(i), original = structuredClone(p), replacement = structuredClone(p.rules[0]);
  replacement.pin = { id: "EXAMPLE-replacement", version: 1, fingerprint: "pending" }; replacement.parameters[0].value = known(.75);
  replacement.pin.fingerprint = dimensionRuleFingerprint(replacement);
  i.overrides = [{ id: "EXAMPLE-override", replacesRule: p.rules[0].pin, replacement, approval: replacement.approval, binding: i.binding }];
  construction(i).expectedRulePins[0] = replacement.pin;
  const o = result(i); assert.deepEqual(value(o.cuttingBlank), { u: 600.75, v: 400, t: 18 }); assert.equal(value(o.perAxis.u.totalPreparationRemovalMm), .75);
  assert.equal(o.contributions.filter(c => c.effectKey === "preparation:u-min").length, 1); assert.deepEqual(p, original); assert.equal(o.cuttingEligibility.status, "blocked");
});
