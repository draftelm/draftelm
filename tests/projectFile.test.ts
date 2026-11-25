import test from "node:test";
import { verify } from "./panelManufacturingFixtures";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { applyPanelPropertyDraft, catalogueReference, createPanelManufacturingDocument, manufacturingFingerprint as fingerprint, panelPropertyDraft, resolvePanelManufacturing, stageCataloguePreset, syntheticPanelExample } from "../src/manufacturing";
import type { CatalogueEntry, ManufacturingCatalogue } from "../src/manufacturing";
import { generateDrawingDocument, getDrawingProfile, plotSheet } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { createProjectFile, MAX_PROJECT_BYTES, parseProjectFile, projectContentFingerprint, projectFilename, serializeProjectFile } from "../src/project/projectFile";
import type { PortableDraftelmProjectFile, PanelDraftRecovery, ProjectContent } from "../src/project/projectFile";

const id = "chest/drawer-1/front", second = "chest/drawer-2/front";
const date = "2026-11-25T12:00:00.000Z";
function fixture(width = 900, height = 850, depth = 500, count = 4): ProjectContent {
  const specification = createDemoChestSpecification(); specification.dimensions = { width, height, depth }; specification.drawerCount = count;
  const result = generateFurniture(specification); assert(result.geometryValid, result.issues.map(i => i.message).join("; "));
  return { identity: { id: "test-project-stable-id", name: "Workshop chest 01" }, specification, manufacturing: { properties: createPanelManufacturingDocument(result), syntheticExample: false, beforeExample: null, catalogue: { schemaVersion: 1, id: "project-library", entries: [] }, panelViews: { [id]: { face: "b", rotation: 90 } }, drawing: { profile: manufacturingWorkflowProfile(getDrawingProfile()), baseProfileId: "furniture-workshop" }, mode: "advanced", area: "panels" }, presentation: { workspace: "manufacturing", selectedIds: [id], activeId: id }, recovery: null };
}
function save(content = fixture()) { return createProjectFile(content, 7, date); }
function library(): ManufacturingCatalogue {
  const entry: CatalogueEntry = { id: "SYNTHETIC-sheet", name: "SYNTHETIC exact board", owner: { kind: "company", id: "SYNTHETIC-company" }, version: 1, syntheticExample: true, kind: "material", specification: { status: "provisional", reason: "SYNTHETIC TEST ONLY", value: { kind: "material", stockMaterialId: "demo-sheet", nominalThicknessMm: 18, manufacturerCodes: [{ manufacturerId: "SYNTHETIC-MAKER", code: "EXACT-A" }], supplierCodes: [], product: { schemaVersion: 1, manufacturer: "SYNTHETIC maker", product: "Test board", sku: "EXACT-A", decor: "SYNTHETIC finish" } } } };
  return { schemaVersion: 1, id: "SYNTHETIC-company-library", entries: [entry] };
}
function withLibrary() {
  const c = fixture(), result = generateFurniture(c.specification), lib = library(); c.manufacturing.catalogue = lib;
  const d = stageCataloguePreset(panelPropertyDraft(c.manufacturing.properties.panels.find(p => p.componentId === id)!), catalogueReference(lib.id, lib.entries[0]), { kind: "material" });
  c.manufacturing.properties = applyPanelPropertyDraft(c.manufacturing.properties, result, [id], d, true); c.manufacturing.syntheticExample = true; return c;
}
function withDraft() {
  const c = fixture(), record = c.manufacturing.properties.panels.find(p => p.componentId === id)!;
  const draft = panelPropertyDraft(record); draft.materialDescription = "Uncommitted board"; draft.faces.b.finish = "specified"; draft.faces.b.finishId = ""; draft.edges["v-min"].thickness = "unfinished numeric value";
  const panel: PanelDraftRecovery = { componentId: id, baseRecordFingerprint: fingerprint(record), draft, selectedEdge: "v-min", advancedScope: [id, second], guided: { fields: ["material", "edge:v-min"], scope: [id, second], question: "edge" } };
  c.recovery = { schemaVersion: 1, projectId: c.identity.id, engineeringRevision: c.manufacturing.properties.binding.engineeringRevision, appliedFingerprint: fingerprint(c.manufacturing.properties), panels: [panel] }; return c;
}

test("complete project save/open is an exact round trip without shared mutable records", () => {
  const c = fixture(), original = structuredClone(c), file = save(c), restored = parseProjectFile(serializeProjectFile(file));
  assert.deepEqual(restored.file, file); assert.deepEqual(c, original); assert.equal(projectContentFingerprint(restored.file), projectContentFingerprint(c));
  restored.file.manufacturing.properties.panels.pop(); assert.equal(file.manufacturing.properties.panels.length, 29);
  assert.equal(file.identity.id, c.identity.id); assert.equal(file.provenance.savedRevision, 7); assert.equal(file.provenance.savedAt, date);
  assert(!("components" in file)); assert(!("bom" in file)); assert(!("meshes" in file)); assert(!("pdf" in file));
});
for (const [w, h, d, count] of [[1000, 900, 550, 3], [1100, 1050, 600, 5], [760, 700, 480, 2], [900, 850, 500, 4]]) test(`configuration ${w} × ${h} × ${d}, ${count} drawers restores exact engineering source`, () => {
  const c = fixture(w, h, d, count), { file, result } = parseProjectFile(serializeProjectFile(save(c)));
  assert.deepEqual(file.specification, c.specification); assert.deepEqual(result, generateFurniture(c.specification)); assert.equal(result.components.filter(p => p.kind === "panel").length, 5 + 6 * count);
});
test("supported non-default construction settings and hardware IDs survive without default substitution", () => {
  const c = fixture(); c.specification.construction.fronts.verticalGap = 4; c.specification.hardware.runner.definitionId = "SYNTHETIC-specific-runner";
  c.manufacturing.properties = createPanelManufacturingDocument(generateFurniture(c.specification));
  const f = save(c); assert.equal(f.specification.construction.fronts.verticalGap, 4); assert.equal(f.specification.hardware.runner.definitionId, "SYNTHETIC-specific-runner");
});
test("applied product versions, manufacturer identity and per-occurrence differences recover", () => {
  const c = withLibrary(), f = save(c), recovered = parseProjectFile(serializeProjectFile(f));
  assert.deepEqual(recovered.file.manufacturing.catalogue, c.manufacturing.catalogue); assert.equal(f.cataloguePins.length, 1);
  const p = f.manufacturing.properties.panels.find(p => p.componentId === id)!; assert(p.material.status === "provisional"); assert.equal(p.material.value.catalogue!.entry.version, 1); assert.equal(p.material.value.manufacturerCodes[0].code, "EXACT-A");
  assert.notDeepEqual(p.material, f.manufacturing.properties.panels.find(p => p.componentId === second)!.material);
  assert.deepEqual(resolvePanelManufacturing(recovered.result, recovered.file.manufacturing.properties), resolvePanelManufacturing(generateFurniture(c.specification), c.manufacturing.properties));
});
test("newer catalogue versions do not substitute applied older pins", () => {
  const c = withLibrary(), newer = structuredClone(c.manufacturing.catalogue.entries[0]); newer.version = 2; newer.name = "SYNTHETIC newer board"; c.manufacturing.catalogue.entries.push(newer);
  const result = parseProjectFile(serializeProjectFile(save(c))); assert(result.warnings.some(w => w.includes("older pins"))); assert.equal(result.file.cataloguePins[0].entry.version, 1);
});
test("self-contained older pins recover even when active library has another namespace", () => {
  const c = withLibrary(); c.manufacturing.catalogue = { schemaVersion: 1, id: "different-active-library", entries: [] };
  const f = save(c); assert.equal(f.cataloguePins[0].catalogueId, "SYNTHETIC-company-library");
});
test("explicit per-occurrence grain matching is preserved alongside face and edge identity", () => {
  const c = fixture(), source = generateFurniture(c.specification);
  for (const [i, panelId] of [id, second].entries()) {
    const d = panelPropertyDraft(c.manufacturing.properties.panels.find(p => p.componentId === panelId)!);
    d.grain = "longitudinal"; d.matchingEdited = true; d.matching = { mode: "specified", groupId: "SYNTHETIC-front-grain-group", face: "b", sequence: String(i), originU: "0", originV: String(i * 220), rotation: "90" };
    c.manufacturing.properties = applyPanelPropertyDraft(c.manufacturing.properties, source, [panelId], d);
  }
  const f = save(c); assert.deepEqual(f.manufacturing.properties, c.manufacturing.properties); assert.equal(f.manufacturing.panelViews[id].face, "b");
});
test("drawing company fields, projection, profile and drawing revision recover independently of saved project revision", () => {
  const c = fixture(), p = getDrawingProfile("engineering"); p.sheet.projectionConvention = "first-angle"; p.titleBlock.companyName = "SYNTHETIC workshop"; p.numbering.revision = "R3"; c.manufacturing.drawing = { profile: p, baseProfileId: "engineering" };
  const f = save(c); assert.deepEqual(f.manufacturing.drawing, c.manufacturing.drawing); assert.equal(f.provenance.savedRevision, 7);
});
test("draft recovery preserves incomplete text and scopes without changing committed engineering data", () => {
  const c = withDraft(), f = save(c); assert.deepEqual(f.recovery, c.recovery); assert.deepEqual(f.manufacturing.properties, fixture().manufacturing.properties);
  assert.equal(f.recovery!.panels[0].draft.faces.b.finishId, ""); assert.equal(f.recovery!.panels[0].guided.fields.length, 2);
  assert(!("confirmed" in f.recovery!.panels[0])); assert(!("review" in f.recovery!.panels[0]));
});
test("applied-only snapshot excludes drafts and all draft-only catalogue pins", () => {
  const c = withDraft(), lib = library(); c.recovery!.panels[0].draft = stageCataloguePreset(c.recovery!.panels[0].draft, catalogueReference(lib.id, lib.entries[0]), { kind: "material" });
  const included = save(c); assert.equal(included.cataloguePins.length, 1); const excluded = save({ ...c, recovery: null }); assert.equal(excluded.recovery, null); assert.equal(excluded.cataloguePins.length, 0); assert.deepEqual(excluded.manufacturing.properties, included.manufacturing.properties);
});
test("synthetic example exit snapshot recovers exact prior applied values", () => {
  const c = fixture(), properties = c.manufacturing.properties; c.manufacturing.beforeExample = { properties, syntheticExample: false }; c.manufacturing.properties = syntheticPanelExample(properties, generateFurniture(c.specification), id); c.manufacturing.syntheticExample = true;
  const f = save(c); assert.deepEqual(f.manufacturing.beforeExample!.properties, properties); assert.equal(f.manufacturing.syntheticExample, true);
});
const corruptions: [string, (f: PortableDraftelmProjectFile) => void, RegExp][] = [
  ["newer schema", f => { (f as unknown as { schemaVersion: number }).schemaVersion = 2; }, /schema 2 is unsupported/],
  ["missing schema", f => { delete (f as Partial<PortableDraftelmProjectFile>).schemaVersion; }, /unsupported/],
  ["unknown engineering property", f => { Object.assign(f.specification.construction.drawer, { futureJoinery: "unsupported" }); }, /unsupported fields/],
  ["unsupported product family", f => { Object.assign(f.specification, { family: "wardrobe" }); }, /cannot be recovered/],
  ["incompatible engine", f => { f.provenance.engineRevision = "future-engine"; }, /engine recipe/],
  ["wrong units", f => { Object.assign(f.specification, { units: "inch" }); }, /cannot be recovered/],
  ["string dimension", f => { Object.assign(f.specification.dimensions, { width: "900" }); }, /finite number/],
  ["negative dimension", f => { f.specification.dimensions.width = -1; }, /finite number/],
  ["null dimension", f => { Object.assign(f.specification.dimensions, { width: null }); }, /finite number/],
  ["overflowed dimension", f => { f.specification.dimensions.width = Infinity; }, /finite number/],
  ["fractional drawer count", f => { f.specification.drawerCount = 2.5; }, /cannot be recovered/],
  ["unbounded drawer count", f => { f.specification.drawerCount = 1000000; }, /cannot be recovered/],
  ["saved engineering revision", f => { f.provenance.engineeringRevision = "old-revision"; }, /engineering revision differs/],
  ["stale dimensions", f => { f.specification.dimensions.width = 1000; }, /engineering revision differs/],
  ["missing physical panel", f => { f.manufacturing.properties.panels.pop(); }, /physical panel/],
  ["unknown physical panel", f => { f.manufacturing.properties.panels[0].componentId = "missing-panel"; }, /physical panel/],
  ["duplicate physical panel", f => { f.manufacturing.properties.panels[1] = f.manufacturing.properties.panels[0]; }, /physical panel/],
  ["stale panel binding", f => { f.manufacturing.properties.panels[0].binding.engineeringRevision = "stale"; }, /binding changed/],
  ["unrecognised manufacturing requirement", f => { Object.assign(f.manufacturing.properties.panels[0], { futureEngineering: true }); }, /unsupported fields/],
  ["release override", f => { Object.assign(f.manufacturing.properties, { manufacturingReady: true }); }, /release flags/],
  ["drawing purchase override", f => { Object.assign(f.manufacturing.drawing.profile, { hardwarePurchasing: "all" }); }, /Unverified hardware/],
  ["missing drawing panel", f => { f.manufacturing.panelViews.missing = { face: "a", rotation: 0 }; }, /missing physical panel/],
  ["invalid project revision", f => { f.provenance.savedRevision = -1; }, /project revision/],
  ["unknown top-level data", f => { Object.assign(f, { cachedBom: [] }); }, /unsupported fields/],
];
for (const [name, mutate, message] of corruptions) test(`unsafe import rejected: ${name}`, () => { const file = JSON.parse(serializeProjectFile(save())); mutate(file); assert.throws(() => parseProjectFile(JSON.stringify(file)), message); });
for (const [name, mutate, message] of [
  ["missing pinned snapshot", (f: PortableDraftelmProjectFile) => { f.cataloguePins = []; }, /Missing or conflicting/],
  ["stale pin fingerprint", (f: PortableDraftelmProjectFile) => { f.cataloguePins[0].fingerprint = "stale"; }, /fingerprint is stale/],
  ["conflicting immutable catalogue version", (f: PortableDraftelmProjectFile) => { f.manufacturing.catalogue.entries[0].name = "SYNTHETIC manipulated"; }, /conflicts/],
  ["removed synthetic provenance", (f: PortableDraftelmProjectFile) => { f.manufacturing.syntheticExample = false; }, /Synthetic/],
] as const) test(`catalogue recovery rejects ${name}`, () => { const file = JSON.parse(serializeProjectFile(save(withLibrary()))); mutate(file); assert.throws(() => parseProjectFile(JSON.stringify(file)), message); });
for (const [name, mutate] of [
  ["different project", (f: PortableDraftelmProjectFile) => { f.recovery!.projectId = "another-project"; }],
  ["different source", (f: PortableDraftelmProjectFile) => { f.recovery!.engineeringRevision = "old-source"; }],
  ["different applied state", (f: PortableDraftelmProjectFile) => { f.recovery!.appliedFingerprint = "old-state"; }],
  ["changed occurrence record", (f: PortableDraftelmProjectFile) => { f.recovery!.panels[0].baseRecordFingerprint = "old-record"; }],
  ["missing scope occurrence", (f: PortableDraftelmProjectFile) => { f.recovery!.panels[0].advancedScope.push("missing-panel"); }],
  ["cross-group guided scope", (f: PortableDraftelmProjectFile) => { f.recovery!.panels[0].guided.scope.push("chest/carcass/left"); }],
  ["restored review consent", (f: PortableDraftelmProjectFile) => { Object.assign(f.recovery!.panels[0], { confirmed: true }); }],
  ["unknown draft property", (f: PortableDraftelmProjectFile) => { Object.assign(f.recovery!.panels[0].draft, { unsupportedMachining: true }); }],
] as const) test(`draft recovery rejects ${name}`, () => { const file = JSON.parse(serializeProjectFile(save(withDraft()))); mutate(file); assert.throws(() => parseProjectFile(JSON.stringify(file))); });
test("malformed, partial legacy, huge and deeply nested files reject without mutating the current project", () => {
  const live = save(), before = fingerprint(live);
  for (const raw of ["{", "null", "[]", JSON.stringify({ schemaVersion: 1, properties: live.manufacturing.properties }), " ".repeat(MAX_PROJECT_BYTES + 1), '{"format":"DRAFTELM","schemaVersion":1,"__proto__":{}}', `${'['.repeat(45)}0${']'.repeat(45)}`]) assert.throws(() => parseProjectFile(raw));
  assert.equal(fingerprint(live), before);
});
test("geometry, BOM, occurrence variants and every drawing vector regenerate deterministically; reference invariants stay intact", () => {
  const c = fixture(), original = generateFurniture(c.specification), restored = parseProjectFile(serializeProjectFile(save(c)));
  const input = { properties: c.manufacturing.properties, requestedPanelIds: [id], syntheticExample: false, panelViews: c.manufacturing.panelViews };
  const a = generateDrawingDocument(original, c.manufacturing.drawing.profile, undefined, input).document!, b = generateDrawingDocument(restored.result, restored.file.manufacturing.drawing.profile, undefined, { ...input, properties: restored.file.manufacturing.properties }).document!;
  assert.deepEqual(restored.result.bom, original.bom); assert.equal(a.sheets.length, 16); assert.equal(b.sheets.length, 16);
  for (let i = 0; i < a.sheets.length; i++) assert.deepEqual(plotSheet(b, b.sheets[i]), plotSheet(a, a.sheets[i]));
  assert.equal(b.reconciliation.panelQuantity, 29); assert.equal(b.componentDimensionCoverage.displayedDimensionIds.length, 87); assert.equal(b.functionalDimensionCoverage.displayedRequestIds.length, 26);
  assert.equal(restored.result.manufacturingReady, false); assert.equal(b.complianceVerified, false); assert.equal(b.profile.hardwarePurchasing, "approved-only"); assert(b.hardware.allowances.every(r => r.purchasingQuantity === 0));
});
test("safe project-based filenames and independent save/drawing revisions", () => { assert.equal(projectFilename("Workshop chest 01"), "Workshop-chest-01.draftelm.json"); assert.equal(projectFilename("../../<>"), "DRAFTELM-project.draftelm.json"); const c = fixture(); assert.equal(createProjectFile(c, 8, date).provenance.savedRevision, 8); assert.equal(c.manufacturing.drawing.profile.numbering.revision, "A"); });

test("portable JSON excludes derived geometry/BOM snapshots and restores evidence bindings exactly", () => {
  const original = save(), raw = serializeProjectFile(original), portable = JSON.parse(raw);
  assert.deepEqual(Object.keys(portable.manufacturing.properties.binding).sort(), ["engineeringRevision", "resolverVersion"]);
  assert.deepEqual(Object.keys(portable.manufacturing.properties.panels[0].binding), ["engineeringRevision"]);
  assert.deepEqual(parseProjectFile(raw).file.manufacturing.properties, original.manufacturing.properties);
});
test("draft-only incompatible catalogue stock is rejected before replacement", () => {
  const c = withDraft(), lib = library(), entry = lib.entries[0];
  assert(entry.specification.status === "provisional" && entry.specification.value.kind === "material"); entry.specification.value.nominalThicknessMm = 12;
  c.recovery!.panels[0].draft = stageCataloguePreset(c.recovery!.panels[0].draft, catalogueReference(lib.id, entry), { kind: "material" });
  assert.throws(() => save(c), /incompatible.*stock\/thickness/);
});

test("supplied occurrence evidence remains exactly bound after portable binding reconstruction", () => {
  const c = fixture(), panel = c.manufacturing.properties.panels.find(p => p.componentId === id)!;
  panel.grain = verify(panel, "grain", { direction: "non-directional" }); c.manufacturing.syntheticExample = true;
  const f = save(c), recovered = parseProjectFile(serializeProjectFile(f));
  assert.deepEqual(recovered.file.manufacturing.properties, c.manufacturing.properties);
  assert.equal(recovered.file.manufacturing.properties.panels.find(p => p.componentId === id)!.grain.status, "verified");
  assert.equal(resolvePanelManufacturing(recovered.result, recovered.file.manufacturing.properties).validation.valid, true);
  assert.equal(recovered.result.manufacturingReady, false);
});
