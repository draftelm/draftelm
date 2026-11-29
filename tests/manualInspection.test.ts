import test from "node:test";
import assert from "node:assert/strict";
import { Group, Object3D, Vector3 } from "three";
import { PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelManufacturingDocument, resolvePanelManufacturing } from "../src/manufacturing";
import { createPreviewModel, selectPanels } from "../src/components/furniture/viewerGeometry";
import type { PanelRole } from "../src/components/furniture/viewerGeometry";
import { EMPTY_MANUAL_OFFSETS, MANUAL_OFFSET_LIMIT_MM, manualOffsetFor, manualSceneOffset, parseManualOffset, reconcileManualInspection, setManualOffset, ZERO_MANUAL_OFFSET } from "../src/components/furniture/manualInspection";
import { groupDrawerPanels } from "../src/components/furniture/drawerMotion";
import { advanceVisualFrame, createExplosionPlan, explosionOffsets, initialVisualFrame, visualFrameSettled } from "../src/components/furniture/explosion";
import type { ExplosionMode, VisualFrame } from "../src/components/furniture/explosion";
import { visibleModelBounds } from "../src/components/furniture/modelFraming";
import { createProjectFile, parseProjectFile, projectContentFingerprint, serializeProjectFile } from "../src/project/projectFile";
import type { ProjectContent } from "../src/project/projectFile";
import { generateDrawingDocument, getDrawingProfile, plotSheet } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { packageManufacturingInput, selectDrawingPackage } from "../src/drawings/outputPackages";
import { exportDrawingPDF } from "../src/drawings/pdf";
import { defaultCustomerPreferences } from "../src/drawings/customer/preferences";
import { generateCustomerDrawings } from "../src/drawings/customer/generate";
import { exportCustomerDrawingPDF } from "../src/drawings/customer/pdf";

const source = generateFurniture(createDemoChestSpecification()), model = createPreviewModel(source);
const ids = model.panels.map(p => p.component.id), front = "chest/drawer-1/front", other = "chest/drawer-2/front", side = "chest/carcass/left";
const drawers = groupDrawerPanels(source.assemblies, model), plan = createExplosionPlan(model, drawers);
const visible: Record<PanelRole, boolean> = { carcass: true, box: true, front: true, back: true };
const value = { xMm: 225.5, yMm: -130.25, zMm: 81.125 };

for (const [axis, expected] of [["xMm", [.125, 0, 0]], ["yMm", [0, .125, 0]], ["zMm", [0, 0, .125]]] as const) test(`${axis}: independent world-axis conversion preserves right/up/rearward signs`, () => {
  assert.deepEqual(manualSceneOffset({ ...ZERO_MANUAL_OFFSET, [axis]: 125 }), expected);
  assert.deepEqual(manualSceneOffset({ ...ZERO_MANUAL_OFFSET, [axis]: -125 }), expected.map(n => n === 0 ? 0 : -n));
});
test("finite signed decimals, zero and interaction limits are accepted", () => {
  assert.deepEqual(parseManualOffset({ xMm: "+225.5", yMm: "-130.25", zMm: ".125" }), { xMm: 225.5, yMm: -130.25, zMm: .125 });
  assert.deepEqual(parseManualOffset({ xMm: "-0", yMm: "0.0", zMm: " 0 " }), ZERO_MANUAL_OFFSET);
  assert.equal(parseManualOffset({ xMm: "10000", yMm: "-10000", zMm: "1e-2" })?.zMm, .01);
});
for (const invalid of ["", " ", "NaN", "Infinity", "-Infinity", "1e309", "0x20", "--2", "3mm", "10000.01", "-10001"]) test(`invalid numeric input ${JSON.stringify(invalid)} retains last valid displacement`, () => {
  assert.equal(parseManualOffset({ xMm: invalid, yMm: "0", zMm: "0" }), null);
});
test("command boundary rejects nonfinite, out-of-bound and unknown physical occurrences", () => {
  const offsets = setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, ids);
  for (const xMm of [NaN, Infinity, -Infinity, MANUAL_OFFSET_LIMIT_MM + 1]) assert.equal(setManualOffset(offsets, front, { ...value, xMm }, ids), offsets);
  assert.equal(setManualOffset(offsets, "Separate front", value, ids), offsets);
});
test("equal manufacturing variants retain independent exact physical occurrence offsets", () => {
  const offsets = setManualOffset(setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, ids), other, { xMm: -60, yMm: 45, zMm: -200 }, ids);
  assert.deepEqual(manualOffsetFor(offsets, front), value);
  assert.deepEqual(manualOffsetFor(offsets, other), { xMm: -60, yMm: 45, zMm: -200 });
  assert.equal(manualOffsetFor(offsets, "chest/drawer-3/front"), ZERO_MANUAL_OFFSET);
  assert.deepEqual(selectPanels([front, other], model.panels).ids, [front, other]);
});
test("zero and Reset selected remove only the specified manual transform; Reset all has no source effects", () => {
  const offsets = setManualOffset(setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, ids), side, value, ids);
  const selected = setManualOffset(offsets, front, ZERO_MANUAL_OFFSET, ids);
  assert.deepEqual(Object.keys(selected), [side]); assert.deepEqual(manualOffsetFor(selected, front), ZERO_MANUAL_OFFSET);
  assert.deepEqual(manualOffsetFor(offsets, front), value); assert.deepEqual(Object.keys(EMPTY_MANUAL_OFFSETS), []);
});
test("navigation and shared selection retain the same session state; changed geometry and missing IDs reconcile safely", () => {
  const state = { sourceRevision: source.specificationRevision, offsets: setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, ids) };
  for (const selected of [side, other, front]) { selectPanels([selected], model.panels); assert.equal(reconcileManualInspection(state, source.specificationRevision, ids), state); }
  assert.deepEqual(reconcileManualInspection(state, "changed-revision", ids).offsets, {});
  assert.deepEqual(reconcileManualInspection(state, source.specificationRevision, ids.filter(id => id !== front)).offsets, {});
  assert.deepEqual(reconcileManualInspection(state, source.specificationRevision, []).offsets, {});
});
for (const mode of ["assembly", "panels"] as const) test(`${mode}: real group composition applies manual movement once and preserves drawer suspension/restore`, () => {
  const positions = { "chest/drawer-1": .75 };
  let frame: VisualFrame = initialVisualFrame(mode);
  const settle = (amount: number, nextMode: ExplosionMode = mode) => { for (let n = 0; n < 1000; n++) { frame = advanceVisualFrame(frame, nextMode, amount, drawers, positions, 300, 1 / 60); if (visualFrameSettled(frame, nextMode, amount, drawers, positions, 300)) return; } assert.fail("animation did not settle"); };
  const world = () => {
    const auto = explosionOffsets(plan, frame.mode, frame.amount), root = new Group(), panel = new Group(), manual = new Group(), mesh = new Object3D();
    root.position.fromArray(frame.amount > 0 ? auto.drawerOffsets["chest/drawer-1"] : [0, 0, frame.openingZ["chest/drawer-1"] ?? 0]);
    panel.position.fromArray(auto.panelOffsets[front]); manual.position.fromArray(manualSceneOffset(value)); mesh.position.fromArray(model.panels.find(p => p.component.id === front)!.center);
    root.add(panel); panel.add(manual); manual.add(mesh); root.updateMatrixWorld(true);
    const actual = mesh.getWorldPosition(new Vector3()).toArray();
    const expected = mesh.position.clone().add(root.position).add(panel.position).add(manual.position).toArray();
    assert.deepEqual(actual, expected); assert.deepEqual(manual.position.toArray(), [.2255, -.13025, .081125]);
  };
  settle(0); assert.equal(frame.openingZ["chest/drawer-1"], -.225); world();
  settle(1); assert.equal(frame.openingZ["chest/drawer-1"], 0); world();
  settle(0); assert.equal(frame.openingZ["chest/drawer-1"], -.225); world(); assert.deepEqual(positions, { "chest/drawer-1": .75 });
});
test("Fit selected and visible model bounds include manual movement plus current automatic pose without modifying geometry", () => {
  const snapshot = JSON.stringify(model), offsets = setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, ids);
  for (const mode of ["assembly", "panels"] as const) for (const amount of [0, .4, 1]) {
    const before = visibleModelBounds(model, drawers, { "chest/drawer-1": .5 }, 300, visible, plan, mode, amount, [front])!;
    const after = visibleModelBounds(model, drawers, { "chest/drawer-1": .5 }, 300, visible, plan, mode, amount, [front], offsets)!;
    for (let i = 0; i < 3; i++) assert(Math.abs(after.center[i] - before.center[i] - manualSceneOffset(value)[i]) < 1e-9);
    assert(before.size.every((n,i)=>Math.abs(n-after.size[i])<1e-9));
  }
  assert.equal(visibleModelBounds(model, drawers, {}, 300, { ...visible, front: false }, plan, "assembly", 0, [front], offsets), null);
  assert.equal(JSON.stringify(model), snapshot);
});

async function streams(bytes: Uint8Array) {
  const pdf = await PDFDocument.load(bytes);
  return pdf.getPages().map(p => { const contents = p.node.Contents(); return (contents instanceof PDFArray ? contents.asArray() : [contents]).filter(Boolean).map(ref => { const raw = pdf.context.lookup(ref!); return raw instanceof PDFRawStream ? Buffer.from(decodePDFRawStream(raw).decode()).toString("base64") : ""; }); });
}
for (const [count, dimensions] of [[4, { width: 900, height: 850, depth: 500 }], [3, { width: 720, height: 740, depth: 430 }], [5, { width: 1100, height: 1120, depth: 620 }]] as const) {
  test(`${count} drawers: displacement preserves complete source, topology, variants, BOM, measurements, revisions, Save/Open and drawing/PDF content`, async () => {
    const specification = createDemoChestSpecification(); specification.drawerCount = count; specification.dimensions = { ...dimensions };
    const result = generateFurniture(specification), preview = createPreviewModel(result), available = preview.panels.map(p => p.component.id), properties = createPanelManufacturingDocument(result);
    const profile = manufacturingWorkflowProfile(getDrawingProfile()), input = { properties, requestedPanelIds: [front], syntheticExample: false };
    const content: ProjectContent = { identity: { id: "manual-isolation-test", name: "Inspection test" }, specification, manufacturing: { properties, syntheticExample: false, beforeExample: null, catalogue: { schemaVersion: 1, id: "test", entries: [] }, panelViews: {}, drawing: { profile, baseProfileId: profile.id }, mode: "basic", area: "panels" }, presentation: { workspace: "design", selectedIds: [front], activeId: front }, recovery: null };
    const engineering = JSON.stringify({ result, properties, resolved: resolvePanelManufacturing(result, properties), preview });
    const fingerprint = projectContentFingerprint(content), saved = serializeProjectFile(createProjectFile(content, 1, "2026-11-29T12:00:00Z"));
    const documents = () => ["custom", "workshop", "detailed"].map(purpose => { const p = selectDrawingPackage(profile, purpose as "custom" | "workshop" | "detailed"); const generated = generateDrawingDocument(result, p, undefined, packageManufacturingInput(p, input)); assert(generated.document, generated.issues.join("; ")); return generated.document; });
    const before = documents(), customer = generateCustomerDrawings(result, properties, defaultCustomerPreferences(), content.identity).document!;
    const beforePlots = before.map(d => d.sheets.map(s => plotSheet(d, s))), beforePDF = await Promise.all(before.map(async d => streams(await exportDrawingPDF(d))));
    const customerPDF = await streams(await exportCustomerDrawingPDF(customer));
    let offsets = setManualOffset(EMPTY_MANUAL_OFFSETS, front, value, available); offsets = setManualOffset(offsets, side, { xMm: -900, yMm: 500, zMm: -700 }, available);
    const ds = groupDrawerPanels(result.assemblies, preview), ep = createExplosionPlan(preview, ds);
    assert(visibleModelBounds(preview, ds, {}, 300, visible, ep, "panels", 1, undefined, offsets));
    assert.equal(JSON.stringify({ result, properties, resolved: resolvePanelManufacturing(result, properties), preview }), engineering);
    assert.equal(projectContentFingerprint(content), fingerprint);
    assert.equal(serializeProjectFile(createProjectFile(content, 1, "2026-11-29T12:00:00Z")), saved);
    assert(!/manualOffsets|xMm|manualInspection/.test(saved)); assert.equal(parseProjectFile(saved).file.schemaVersion, 1);
    const after = documents(); assert.deepEqual(after, before); assert.deepEqual(after.map(d => d.sheets.map(s => plotSheet(d, s))), beforePlots);
    assert.deepEqual(await Promise.all(after.map(async d => streams(await exportDrawingPDF(d)))), beforePDF);
    const customerAfter = generateCustomerDrawings(result, properties, defaultCustomerPreferences(), content.identity).document!;
    assert.deepEqual(customerAfter, customer); assert.deepEqual(await streams(await exportCustomerDrawingPDF(customerAfter)), customerPDF);
    assert.equal(customerAfter.manufacturingReady, false); assert(before.every(d => !d.manufacturingReady));
    if (count === 4) assert.deepEqual(before.map(d => d.sheets.length), [16, 12, 17]);
  });
}
