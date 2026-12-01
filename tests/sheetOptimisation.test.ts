import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelManufacturingDocument, provisionalProperty as proposed } from "../src/manufacturing/properties";
import { assessNestingEligibility } from "../src/manufacturing/dimensions/eligibility";
import { createPlanningJob, solvePlanningJob, validatePlanningResult, validateCurrentPlanningResult, PlanningInputError } from "../src/manufacturing/nesting";
import type { PlanningJobInputs, PlanningResult } from "../src/manufacturing/nesting";
import { planningFixture, refreshFixture, referencePlanningFixture } from "./sheetOptimisationFixtures";
import { equalManufacturingData, manufacturingFingerprint } from "../src/manufacturing/canonical";

const run = (f: PlanningJobInputs) => { const job = createPlanningJob(f); return { job, result: solvePlanningJob(job, f) }; };
const near = (a: number, b: number) => assert(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
const inputError = (f: () => unknown, code: string) => assert.throws(f, e => e instanceof PlanningInputError && e.diagnostics.some(d => d.code === code));
const first = (f: PlanningJobInputs) => f.document.panels[0];

test("large-data equality preserves canonical finite-JSON and exact string semantics", () => {
  const a = { z: [0, true, null, { x: "exact-source-pin" }], a: 3.25 }, b = { a: 3.25, z: [-0, true, null, { x: "exact-source-pin" }] };
  assert.equal(manufacturingFingerprint(a), manufacturingFingerprint(b)); assert(equalManufacturingData(a, b)); assert(!equalManufacturingData(a, { ...b, a: 3.250000000000001 }));
  for (const invalid of [NaN, Infinity, undefined, new Date(), new Array(2), { value: undefined }, { [Symbol("hidden")]: 1 }, Object.create(null)]) assert.equal(equalManufacturingData(invalid, invalid), false);
  const large = "source/".repeat(200000); assert(equalManufacturingData({ large }, { large: large.slice() })); assert(!equalManufacturingData({ large }, { large: large + "changed" }));
});

test("A/E: single exact-fit blank has no cuts, kerf, residual or terminal allowance", () => {
  const { job, result: r } = run(planningFixture([{ u: 600, v: 400 }], 600, 400));
  assert.equal(r.sheets.length, 1); assert.equal(r.sheets[0].nodes.length, 1); assert.equal(r.sheets[0].cutOrder.length, 0);
  assert.equal(r.metrics.placedArea, 240000); assert.equal(r.metrics.kerfArea, 0); assert.equal(r.metrics.residualArea, 0); assert.equal(r.metrics.rawUtilisation, 1);
  assert(validatePlanningResult(job, r).valid);
});
test("B: one separating cut consumes full parent-span kerf and accounts for residual", () => {
  const { result: r } = run(planningFixture([{ u: 600, v: 400 }], 700, 400));
  assert.equal(r.sheets[0].cutOrder.length, 1); assert.equal(r.metrics.kerfArea, 1200); assert.equal(r.metrics.residualArea, 38800);
});
test("B/E: kerf-only trailing strip needs no zero-width child or extra terminal kerf", () => {
  const { result: r } = run(planningFixture([{ u: 600, v: 400 }], 603, 400));
  assert.equal(r.sheets[0].nodes.length, 2); assert.equal(r.metrics.residualArea, 0); assert.equal(r.metrics.kerfArea, 1200);
});
test("C: two exact rectangles separated by one kerf have analytically known metrics", () => {
  const { result: r } = run(planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400 }], 1203, 400));
  assert.equal(r.metrics.placed, 2); assert.equal(r.metrics.sheets, 1); assert.equal(r.sheets[0].cutOrder.length, 1);
  assert.equal(r.metrics.kerfArea, 1200); assert.equal(r.metrics.residualArea, 0); near(r.metrics.rawUtilisation, 480000 / 481200);
});
test("D: recursive guillotine partition has three full-region cuts for a four-part grid", () => {
  const { job, result: r } = run(planningFixture(Array.from({ length: 4 }, () => ({ u: 600, v: 400 })), 1203, 803));
  assert.equal(r.metrics.placed, 4); assert.equal(r.metrics.sheets, 1); assert.equal(r.sheets[0].cutOrder.length, 3); assert.equal(r.metrics.kerfArea, 6009); assert.equal(r.metrics.residualArea, 0);
  assert(validatePlanningResult(job, r).valid);
});
test("F: decimal initial blanks are retained without integer rounding", () => {
  const { result: r } = run(planningFixture([{ u: 597.75, v: 399.4 }], 597.75, 399.4));
  assert.deepEqual(r.sheets[0].placements[0].blank, { u: 597.75, v: 399.4, t: 18 }); assert.equal(r.metrics.rawUtilisation, 1);
});
test("G: decimal kerf is charged once across the actual cut span", () => {
  const f = planningFixture([{ u: 600.25, v: 400.5 }, { u: 600.25, v: 400.5 }], 1203.75, 400.5); f.settings.kerf = 3.25;
  const { result: r } = run(f); assert.equal(r.metrics.placed, 2); assert.equal(r.metrics.kerfArea, 3.25 * 400.5); assert.equal(r.metrics.residualArea, 0);
});
test("F/G: decimal cancellation cannot invent trailing kerf or shrink a required blank", () => {
  const f = planningFixture([{ u: 1.1, v: 1 }, { u: 1.1, v: 1 }], 2.3, 1); f.settings.kerf = .1;
  const { job, result: r } = run(f); assert.equal(r.metrics.sheets, 1); assert.equal(r.metrics.placed, 2); assert.equal(r.metrics.residualArea, 0); assert.equal(r.metrics.kerfArea, .1); assert(validatePlanningResult(job, r).valid);
});
test("H: asymmetric total perimeter exclusions include boundary-cut allowances exactly once", () => {
  const f = planningFixture([{ u: 600, v: 400 }], 620, 430); f.settings.trim = { left: 5, right: 15, top: 7, bottom: 23 };
  const { result: r } = run(f), p = r.sheets[0].placements[0]; assert.equal(p.x, 5); assert.equal(p.y, 7); assert.equal(r.metrics.trimArea, 620 * 430 - 600 * 400); assert.equal(r.metrics.kerfArea, 0); assert.equal(r.metrics.usableUtilisation, 1);
});
for (const [label, mutate] of [
  ["I negative trim", (f: PlanningJobInputs) => { f.settings.trim.left = -1; }],
  ["I zero usable width", (f: PlanningJobInputs) => { f.settings.trim.left = f.stocks[0].sheetU; }],
  ["J zero stock dimension", (f: PlanningJobInputs) => { f.stocks[0].sheetU = 0; }],
  ["J infinite stock", (f: PlanningJobInputs) => { f.stocks[0].sheetV = Infinity; }],
  ["J NaN thickness", (f: PlanningJobInputs) => { f.stocks[0].thickness = NaN; }],
  ["L missing kerf", (f: PlanningJobInputs) => { delete (f.settings as Partial<typeof f.settings>).kerf; }],
  ["missing trim", (f: PlanningJobInputs) => { delete (f.settings.trim as Partial<typeof f.settings.trim>).top; }],
  ["negative kerf", (f: PlanningJobInputs) => { f.settings.kerf = -1; }],
  ["unsupported tolerance", (f: PlanningJobInputs) => { Object.assign(f.settings, { tolerance: NaN }); }],
  ["unbounded work", (f: PlanningJobInputs) => { f.settings.limits.maxWork = Infinity; }],
  ["zero strategies", (f: PlanningJobInputs) => { f.settings.limits.strategies = 0; }],
  ["mixed format same identity", (f: PlanningJobInputs) => { f.stocks.push({ ...f.stocks[0], sheetU: 100 }); }],
  ["missing availability", (f: PlanningJobInputs) => { delete (f.stocks[0] as Partial<typeof f.stocks[0]>).availability; }],
  ["invalid finite quantity", (f: PlanningJobInputs) => { f.stocks[0].availability = { mode: "finite", quantity: -1 }; }],
  ["missing provenance", (f: PlanningJobInputs) => { f.stocks[0].provenance.reference = ""; }],
] as const) test(`${label}: rejects invalid explicit inputs with structured settings diagnostics`, () => { const f = planningFixture(); mutate(f); inputError(() => createPlanningJob(f), "invalid-settings"); });
test("K: explicit zero kerf permits adjacent parts without fabricated separation", () => {
  const f = planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400 }], 1200, 400); f.settings.kerf = 0;
  const { result: r } = run(f); assert.equal(r.metrics.placed, 2); assert.equal(r.metrics.kerfArea, 0); assert.equal(r.metrics.rawUtilisation, 1);
});
test("M: reviewed 90-degree orientation swaps projected U/V and preserves physical edges", () => {
  const { result: r } = run(planningFixture([{ u: 600, v: 400 }], 400, 600)); const p = r.sheets[0].placements[0];
  assert.equal(p.rotation, 90); assert.equal(p.width, 400); assert.equal(p.height, 600); assert.deepEqual(p.physicalAxes, { u: "+y", v: "-x", originCorner: "top-right" }); assert.equal(p.physicalEdges.left, p.frame.edges["v-max"].edgeId); assert.equal(p.physicalEdges.top, p.frame.edges["u-min"].edgeId);
});
test("signed physical frames survive stock-space rotation independently of furniture world XYZ", () => {
  const f = planningFixture([{ u: 600, v: 400 }], 600, 400), id = f.document.panels[0].componentId;
  const next = createPanelManufacturingDocument(f.source, { [id]: { u: { axis: "y", sign: -1 }, v: { axis: "x", sign: 1 }, normal: { axis: "z", sign: 1 } } });
  const { orientation, binding } = next.panels[0]; next.panels[0] = { ...f.document.panels[0], orientation, binding }; f.document = next; refreshFixture(f);
  const { result: r } = run(f), p = r.sheets[0].placements[0]; assert.equal(p.rotation, 90); assert.deepEqual(p.blank, { u: 400, v: 600, t: 18 }); assert.equal(p.frame.orientation.u.sign, -1); assert.equal(p.frame.orientation.u.axis, "y"); assert.equal(p.physicalEdges.left, p.frame.edges["v-max"].edgeId);
});
test("N: prohibited rotation leaves the exact blank unplaced, with no dimensional substitution", () => {
  const f = planningFixture([{ u: 600, v: 400 }], 400, 600); f.settings.rotation = "zero-only";
  const { result: r } = run(f); assert.equal(r.metrics.placed, 0); assert.equal(r.unplaced[0].diagnostics[0].code, "grain-prevents-fit"); assert.equal(r.unplaced[0].diagnostics[0].certainty, "proven-for-selected-stock");
});
for (const [grain, axis, rotation] of [["longitudinal", "u", 0], ["longitudinal", "v", 90], ["transverse", "u", 90], ["transverse", "v", 0]] as const) test(`O/P: ${grain} physical grain aligns with stock ${axis} at ${rotation} degrees`, () => {
  const f = planningFixture(); first(f).grain = proposed({ direction: grain, sense: "either" }, "Explicit illustrative grain"); f.stocks[0].grainAxis = axis; refreshFixture(f);
  const { result: r } = run(f); assert.equal(r.sheets[0].placements[0].rotation, rotation); assert.equal(r.sheets[0].placements[0].grainAxis, axis === "u" ? "x" : "y");
});
test("Q: signed directional grain sense blocks reversed 90-degree transverse placement", () => {
  const f = planningFixture(); first(f).grain = proposed({ direction: "transverse", sense: "positive" }, "Explicit directional pattern"); f.stocks[0].grainAxis = "u"; f.stocks[0].grainSense = "positive"; refreshFixture(f);
  const { job, result: r } = run(f); assert.equal(job.blocked[0].diagnostics[0].code, "grain-prevents-fit"); assert.equal(r.metrics.placed, 0);
});
test("Q: unsupported active Face B cannot silently flip or mirror the component", () => {
  const f = planningFixture(); f.reviews[0].activeFace = "b"; const { job } = run(f); assert(job.blocked[0].diagnostics.some(d => d.code === "unsupported-face"));
});
test("Q: decorative/good-face requirements must be supported by exact stock faces", () => {
  const f = planningFixture(); first(f).faces[0].requirements = proposed({ decorative: true, reverse: false, visibleInService: true, goodFaceRequirements: [{ requirementId: "pattern", description: "Illustrative marked face" }] }, "Illustrative face"); refreshFixture(f);
  assert(createPlanningJob(f).blocked[0].diagnostics.some(d => d.code === "unsupported-face"));
  const requirements = first(f).faces[0].requirements;
  assert(requirements.status !== "unassigned"); f.stocks[0].faces.a = structuredClone(requirements.value);
  assert.equal(run(f).result.metrics.placed, 1);
});
test("Q: unresolved stock direction and additional processes remain blocked", () => {
  const f = planningFixture(); first(f).stockOrientation = { status: "unassigned", reason: "No review" }; refreshFixture(f); assert.equal(createPlanningJob(f).blocked[0].diagnostics[0].code, "unresolved-constraints");
  first(f).stockOrientation = proposed({ kind: "non-directional" }, "Explicit"); first(f).otherRequirements = { status: "unassigned", reason: "Unknown operations" }; refreshFixture(f); assert(createPlanningJob(f).blocked[0].diagnostics.some(d => d.code === "unsupported-process"));
});
test("R: continuous grain groups are blocked and never broken into independent placements", () => {
  const f = planningFixture(); const p = first(f); p.grain = proposed({ direction: "longitudinal", sense: "positive" }, "Illustrative grain"); f.stocks[0].grainAxis = "u"; p.grainMatching = proposed({ kind: "specified", groupId: "continuous", faceId: p.faces[0].faceId, sequence: 1, originUvMm: { u: 0, v: 0 }, rotationDeg: 0 }, "Illustrative continuous grain"); refreshFixture(f);
  assert(createPlanningJob(f).blocked[0].diagnostics.some(d => d.code === "continuous-grain-unsupported"));
});
test("S: compatible stock pools different manufacturing variants without merging identities or pins", () => {
  const { job, result: r } = run(planningFixture([{ u: 600, v: 400 }, { u: 599, v: 400, preparation: 1 }], 1203, 400));
  assert.equal(new Set(job.included.map(c => c.groupId)).size, 1); assert.equal(new Set(job.included.map(c => c.candidate.variantId)).size, 2); assert.equal(r.metrics.sheets, 1); assert.equal(new Set(r.sheets[0].placements.map(p => p.occurrenceId)).size, 2);
});
test("T/U: equal rectangles of different decor products or thicknesses use separate stock groups", () => {
  const { job, result: r } = run(planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400, material: "invented-decor-b" }, { u: 600, v: 400, t: 12 }], 1203, 400));
  assert.equal(new Set(job.included.map(c => c.groupId)).size, 3); assert.equal(r.metrics.sheets, 3);
});
test("T: explicit stock selection cannot replace the exact applied material/version", () => {
  const f = planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400, material: "other-decor" }]); f.reviews[0].stockId = f.reviews[1].stockId; assert(createPlanningJob(f).blocked[0].diagnostics.some(d => d.code === "material-mismatch"));
});
test("U: stock thickness mismatch is a blocker even when rectangles fit", () => {
  const f = planningFixture(); f.stocks[0].thickness = 12; assert.equal(createPlanningJob(f).blocked[0].diagnostics[0].code, "thickness-mismatch");
});
test("V: oversized blank is proven impossible for the selected usable format", () => {
  const { result: r } = run(planningFixture([{ u: 1400, v: 900 }], 800, 600)); assert.equal(r.unplaced[0].diagnostics[0].code, "blank-too-large"); assert.equal(r.unplaced[0].diagnostics[0].certainty, "proven-for-selected-stock");
});
test("W: finite stock exhausted retains each unsatisfied exact occurrence", () => {
  const f = planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400 }], 600, 400); f.stocks[0].availability = { mode: "finite", quantity: 1 };
  const { result: r } = run(f); assert.equal(r.metrics.placed, 1); assert.equal(r.metrics.unplaced, 1); assert.equal(r.unplaced[0].diagnostics[0].code, "insufficient-stock"); assert.equal(r.unplaced[0].diagnostics[0].certainty, "heuristic");
});
test("W: finite zero stock is distinct from unrestricted planning", () => {
  const f = planningFixture(); f.stocks[0].availability = { mode: "finite", quantity: 0 }; assert.equal(run(f).result.metrics.sheets, 0);
});
test("independent finite-stock validation rejects an otherwise valid two-sheet layout", () => {
  const f = planningFixture([{ u: 600, v: 400 }, { u: 600, v: 400 }], 600, 400), r = run(f).result;
  f.stocks[0].availability = { mode: "finite", quantity: 1 }; const job = createPlanningJob(f); r.binding = job.binding;
  const v = validatePlanningResult(job, r); assert.equal(v.valid, false); assert(v.diagnostics.some(d => d.message === "Finite stock quantity exceeded."));
});
test("missing selected stock is an exact blocked demand diagnostic", () => {
  const f = planningFixture(); f.reviews[0].stockId = "missing"; assert.equal(createPlanningJob(f).blocked[0].diagnostics[0].code, "missing-stock");
});
test("X: total demand reconciles included, unresolved, explicitly excluded, placed and unplaced", () => {
  const f = planningFixture(Array.from({ length: 4 }, () => ({ u: 600, v: 400 })), 600, 400);
  f.config.assignments.shift(); f.exclusions = [{ occurrenceId: f.reviews[1].occurrenceId, reason: "Explicit illustrative scope" }]; f.stocks[0].availability = { mode: "finite", quantity: 1 }; refreshFixture(f);
  const { job, result: r } = run(f); assert.equal(job.scope, "partial-project"); assert.deepEqual(r.reconciliation, { total: 4, included: 2, blocked: 1, excluded: 1, placed: 1, unplaced: 1 }); assert.equal(job.blocked[0].diagnostics[0].code, "missing-dimensions");
});
test("default reference remains 29 blocked occurrences with no fabricated cutting blanks", () => {
  const f = referencePlanningFixture(); f.source = generateFurniture(createDemoChestSpecification()); f.document = createPanelManufacturingDocument(f.source); f.config = { schemaVersion: 1, assignments: [] }; f.reviews = []; refreshFixture(f);
  const { job, result: r } = run(f); assert.equal(job.demand.length, 29); assert.equal(job.blocked.length, 29); assert.equal(job.included.length, 0); assert.equal(r.metrics.rawArea, 0); assert.equal(r.scope, "partial-project");
});
test("fully configured 29-panel reference uses actual applied engine and multiple material/thickness groups", () => {
  const f = referencePlanningFixture(), { job, result: r } = run(f); assert.equal(job.demand.length, 29); assert.equal(job.blocked.length, 0); assert.equal(r.metrics.placed, 29); assert.equal(r.scope, "complete-project"); assert(new Set(job.included.map(c => c.groupId)).size >= 3); assert.equal(r.productionEligible, false);
});
test("Y: duplicate layout reviews and exclusions are rejected without expanding quantity", () => {
  const f = planningFixture(); f.reviews.push(f.reviews[0]); inputError(() => createPlanningJob(f), "duplicate-occurrence");
  f.reviews.pop(); f.exclusions = [{ occurrenceId: f.reviews[0].occurrenceId, reason: "one" }, { occurrenceId: f.reviews[0].occurrenceId, reason: "two" }]; inputError(() => createPlanningJob(f), "duplicate-occurrence");
});
test("Y: duplicate physical occurrences and grouped quantity masquerading as one occurrence are rejected", () => {
  const f = planningFixture(); f.source.components.push(f.source.components[0]); inputError(() => createPlanningJob(f), "duplicate-occurrence"); f.source.components.pop(); f.source.components[0].quantity = 2; inputError(() => createPlanningJob(f), "duplicate-occurrence");
});
test("Z: altered projection or stale exact review cannot enter a job", () => {
  const f = planningFixture(); f.reviews[0].inputFingerprint += "stale"; inputError(() => createPlanningJob(f), "stale-source");
  refreshFixture(f); f.config.assignments = []; inputError(() => createPlanningJob(f), "stale-source");
});
test("source/stock/settings changes invalidate results while draft/viewer-only values stay outside demand", () => {
  const f = planningFixture(), { job, result } = run(f), draft = structuredClone(f.document); draft.panels[0].grain = { status: "unassigned", reason: "Pending draft" };
  assert(validateCurrentPlanningResult(job, result, f).valid);
  for (const mutate of [(x: PlanningJobInputs) => { x.settings.kerf += .1; }, (x: PlanningJobInputs) => { x.stocks[0].provenance.revision = "2"; }, (x: PlanningJobInputs) => { x.reviews[0].rotations = [0]; }, (x: PlanningJobInputs) => { x.stocks[0].availability = { mode: "finite", quantity: 2 }; }]) {
    const changed = structuredClone(f); mutate(changed); assert(!validateCurrentPlanningResult(job, result, changed).valid); inputError(() => solvePlanningJob(job, changed), "stale-source");
  }
  assert.equal(result.manufacturingReady, false);
});
test("AA: eight bounded strategies reproduce exact trees, identities and metrics", () => {
  const f = planningFixture([{ u: 610, v: 410 }, { u: 420, v: 300 }, { u: 410, v: 610 }, { u: 310, v: 250 }]); const a = run(f), b = run(f);
  assert.deepEqual(a.result, b.result); assert.equal(a.result.search.attempted, 8); assert.equal(a.result.search.optimality, "not-proven");
});

function invalidCase(label: string, mutate: (r: PlanningResult) => void, message?: RegExp) {
  test(label, () => { const f = planningFixture(Array.from({ length: 4 }, () => ({ u: 600, v: 400 })), 1203, 803), { job, result } = run(f); const r = structuredClone(result); mutate(r); const v = validatePlanningResult(job, r); assert.equal(v.valid, false); if (message) assert(v.diagnostics.some(d => message.test(d.message)), v.diagnostics.map(d => d.message).join("; ")); });
}
invalidCase("AB: independent validator rejects physical overlap", r => { r.sheets[0].placements[1].x = 0; r.sheets[0].placements[1].y = 0; }, /overlapping components/);
invalidCase("AB: sub-micron overlap is not accepted through a manufacturing epsilon", r => { const a = r.sheets[0].placements[0], b = r.sheets[0].placements[1]; b.x = a.x + a.width - 1e-8; b.y = a.y; }, /overlapping components/);
invalidCase("AC: independently rejects altered internal kerf", r => { const n = r.sheets[0].nodes.find(n => n.kind === "cut")!; if (n.kind === "cut") n.kerf += .1; }, /kerf/);
invalidCase("AD: independently rejects out-of-bounds cut", r => { const n = r.sheets[0].nodes.find(n => n.kind === "cut")!; if (n.kind === "cut") n.position = -1; });
invalidCase("AD: independently rejects missing residual child", r => { const n = r.sheets[0].nodes.find(n => n.kind === "cut")!; if (n.kind === "cut") n.children[1] = null; });
invalidCase("AD: independently rejects cyclic cut tree", r => { const n = r.sheets[0].nodes.find(n => n.kind === "cut")!; if (n.kind === "cut") n.children[0] = n.id; });
invalidCase("AD: independently rejects child-before-parent cut sequence", r => { r.sheets[0].cutOrder.reverse(); }, /parent-before-child/);
invalidCase("AD: independently rejects unreachable tree regions", r => { r.sheets[0].nodes.push({ id: "orphan", parentId: null, rect: { x: 0, y: 0, width: 10, height: 10 }, kind: "residual" }); });
invalidCase("AD: component leaf must exactly cover the required blank", r => { const n = r.sheets[0].nodes.find(n => n.kind === "component")!; n.rect.width -= 1; });
invalidCase("AD: even a tiny intrusion into a kerf band violates the exact partition", r => { const n = r.sheets[0].nodes.find(n => n.kind === "component")!; n.rect.width += 1e-12; });
invalidCase("validator rejects altered physical rotation mapping", r => { r.sheets[0].placements[0].physicalAxes.u = "+y"; });
invalidCase("validator rejects altered material stock reference", r => { r.sheets[0].placements[0].stockId = "forged"; });
invalidCase("validator rejects changed exact process pins", r => { r.sheets[0].placements[0].processPin.version++; });
invalidCase("validator rejects duplicate occurrence placements", r => { r.sheets[0].placements.push(r.sheets[0].placements[0]); });
invalidCase("validator rejects silently missing demand", r => { r.sheets[0].placements.pop(); });
invalidCase("validator rejects finite-stock overflow/unknown sheets", r => { r.sheets.push({ ...r.sheets[0], id: "extra" }); });
invalidCase("AE: independent area conservation rejects unaccounted material", r => { r.metrics.residualArea += 1; });
invalidCase("validator rejects planning output promoted to production", r => { (r as unknown as { productionEligible: boolean }).productionEligible = true; });
test("AD: non-overlapping pinwheel cannot be offered as a guillotine layout", () => {
  // Five rectangles tile a 6x6 square; every interior horizontal/vertical
  // candidate cut intersects another part. No initial guillotine cut exists.
  const f = planningFixture([{ u: 4, v: 2 }, { u: 2, v: 4 }, { u: 4, v: 2 }, { u: 2, v: 4 }, { u: 2, v: 2 }], 6, 6); f.settings.kerf = 0;
  const { job, result } = run(f), r = structuredClone(result);
  const positions = [[0, 0], [4, 0], [2, 4], [0, 2], [2, 2]];
  const placements = job.included.map((c, i) => ({ ...r.sheets.flatMap(s => s.placements).find(p => p.occurrenceId === c.occurrenceId)!, ...c.orientations.find(o => o.rotation === 0)!, sheetId: "sheet-1", x: positions[i][0], y: positions[i][1] }));
  for (let i = 0; i < placements.length; i++) for (let j = i + 1; j < placements.length; j++) { const a = placements[i], b = placements[j]; assert(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y); }
  r.sheets = [{ ...r.sheets[0], placements, nodes: [{ id: "root", parentId: null, kind: "residual", rect: { x: 0, y: 0, width: 6, height: 6 } }], rootId: "root", cutOrder: [] }];
  assert.equal(validatePlanningResult(job, r).valid, false);
});
test("AE: raw = trim + blank + actual cut kerf + residual on every sheet", () => {
  const f = planningFixture([{ u: 600.25, v: 400.5 }, { u: 420.5, v: 300.25 }, { u: 250.75, v: 650.5 }]); f.settings.trim = { left: 5.5, right: 8.25, top: 4.5, bottom: 11.25 }; f.settings.kerf = 3.25;
  const { result: r } = run(f); for (const { metrics: m } of [...r.perSheet, { metrics: r.metrics }]) { near(m.rawArea, m.trimArea + m.placedArea + m.kerfArea + m.residualArea); near(m.usableArea, m.placedArea + m.kerfArea + m.residualArea); }
});
test("AF: multiple stock sheets preserve one occurrence per leaf", () => {
  const { result: r } = run(planningFixture(Array.from({ length: 3 }, () => ({ u: 600, v: 400 })), 600, 400)); assert.equal(r.metrics.sheets, 3); assert.equal(r.metrics.placed, 3);
});
test("AG: work limit returns best validated partial result and exact unsatisfied diagnostics", () => {
  const f = planningFixture(Array.from({ length: 6 }, () => ({ u: 600, v: 400 }))); f.settings.limits.maxWork = 1;
  const { job, result: r } = run(f); assert.equal(r.search.work, 1); assert.equal(r.search.limitReached, true); assert(r.unplaced.every(p => p.diagnostics[0].code === "solver-limit")); assert.equal(r.metrics.placed + r.metrics.unplaced, 6); assert(validatePlanningResult(job, r).valid);
});
test("AG: explicit component and sheet budgets do not silently drop demand", () => {
  const f = planningFixture(Array.from({ length: 3 }, () => ({ u: 600, v: 400 })), 600, 400); f.settings.limits.maxComponents = 2; f.settings.limits.maxSheets = 1;
  const { result: r } = run(f); assert.equal(r.metrics.placed, 1); assert.equal(r.metrics.unplaced, 2); assert.equal(r.search.limitReached, true);
});
test("AH: planning calculations cannot mint trusted production cutting items", () => {
  const f = planningFixture(), { job, result } = run(f), o = f.projection.occurrences[0]; const a = assessNestingEligibility(o.result, o.input, o.input.binding, { state: "missing", reason: "No production stock approval" });
  assert.notEqual(a.component.state, "known"); assert.equal(result.manufacturingReady, false); assert.equal(result.productionEligible, false); assert.deepEqual(result.trustedProductionItems, []); assert(job.assembly.candidates.every(c => c.eligibility.status === "blocked")); assert.deepEqual(job.assembly.trustedProductionItems, []);
});
