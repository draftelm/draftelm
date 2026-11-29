import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { PanelComponent } from "../src/furniture";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelManufacturingDocument } from "../src/manufacturing";
import { generateDrawingDocument, getDrawingProfile, plotSheet, validateGADocument } from "../src/drawings";
import type { DrawingDocument, DrawingProfile } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { packageManufacturingInput, selectDrawingPackage, referencedPanelSheets } from "../src/drawings/outputPackages";
import { dimensionInformation, workshopRelationshipRows } from "../src/drawings/informationPolicy";
import { assemblyVisibilityDiagnostics, createAssemblyScenes } from "../src/drawings/assemblySheets";
import { translateDrawingPanels } from "../src/drawings/planning/assemblies";
import { explodeDrawingPanels, projectedBounds, projectedPanelOverlaps } from "../src/drawings/planning/explosion";
import { isometricLines, projectPoint } from "../src/drawings/projections";
import { containsRect, overlaps, balloonBounds } from "../src/drawings/annotationGeometry";
import { exportDrawingPDF } from "../src/drawings/pdf";
import { PDFDocument } from "pdf-lib";

function fixture(count = 4, dimensions = { width: 900, height: 850, depth: 500 }, purpose: "custom" | "workshop" | "detailed" = "custom", change?: (p: DrawingProfile) => void) {
  const spec = createDemoChestSpecification(); spec.drawerCount = count; spec.dimensions = dimensions;
  const source = generateFurniture(spec), properties = createPanelManufacturingDocument(source);
  const profile = selectDrawingPackage(manufacturingWorkflowProfile(getDrawingProfile()), purpose); change?.(profile);
  const input = { properties, requestedPanelIds: ["chest/drawer-1/front"], syntheticExample: false };
  const generated = generateDrawingDocument(source, profile, undefined, packageManufacturingInput(profile, input));
  assert(generated.document, generated.issues.join("; "));
  return { source, properties, document: generated.document };
}
const reference = fixture();
const find = (d: DrawingDocument, id: string) => { const s = d.sheets.find(s => s.id === id); assert(s, id); return s; };
const drawer = reference.source.components.filter((p): p is PanelComponent => p.kind === "panel" && p.assemblyId === "chest/drawer-1");

test("front order defect is presentation-only: assembled front contacts the internal front without changing geometry", () => {
  const front = drawer.find(p => p.id.endsWith("/front"))!, internal = drawer.find(p => p.id.endsWith("/box-front"))!;
  assert.equal(front.position.z + front.dimensions.z, internal.position.z);
  assert(front.position.z < internal.position.z);
  const view = find(reference.document, "DS-001").viewports.find(v => v.id.endsWith("-assembled"))!;
  assert.deepEqual(view.presentationOffsets, {});
  assert.deepEqual(view.entities, isometricLines([...drawer].sort((a, b) => a.id.localeCompare(b.id))));
});

test("physical thickness-axis packing preserves outer decorative / internal / rear order and correct directions", () => {
  const explosion = explodeDrawingPanels(drawer), moved = translateDrawingPanels(drawer, explosion.offsets);
  const front = moved.find(p => p.id.endsWith("/front"))!, inner = moved.find(p => p.id.endsWith("/box-front"))!, rear = moved.find(p => p.id.endsWith("/rear"))!;
  assert(front.position.z + front.dimensions.z < inner.position.z);
  assert(inner.position.z + inner.dimensions.z < rear.position.z);
  for (const p of drawer) {
    const o = explosion.offsets[p.id];
    for (const axis of ["x", "y", "z"] as const) if (axis !== p.thicknessAxis) assert.equal(o[axis], 0);
    if (p.id.endsWith("/front") || p.id.endsWith("/box-front")) assert(o.z < 0);
    if (p.id.endsWith("/rear")) assert(o.z > 0);
  }
  const center = (p: typeof front) => projectPoint({ x: p.position.x + p.dimensions.x / 2, y: p.position.y + p.dimensions.y / 2, z: p.position.z + p.dimensions.z / 2 }, "isometric");
  assert(center(front).x < center(inner).x); assert(center(inner).x < center(rear).x);
  assert.deepEqual(projectedPanelOverlaps(moved, 24.99), []);
});

test("layer ordering is independent of semantic ID spelling, input order and absolute world origin", () => {
  const original = explodeDrawingPanels(drawer);
  const renamed = drawer.map((p, i) => ({ ...p, id: `physical-${i}`, position: { x: p.position.x + 123, y: p.position.y - 321, z: p.position.z + 157 } }));
  const changed = explodeDrawingPanels([...renamed].reverse());
  drawer.forEach((p, i) => { for (const a of ["x", "y", "z"] as const) assert(Math.abs(original.offsets[p.id][a] - changed.offsets[renamed[i].id][a]) < 1e-6); });
});

test("six drawer balloons retain exact physical membership, quantities and nominal BOM identities", () => {
  const s = find(reference.document, "DS-001"), model = s.annotationModel!;
  assert.equal(s.balloons!.length, 6); assert.equal(model.items.length, 6);
  for (const placement of s.balloons!) {
    const request = model.balloons.find(b => b.id === placement.annotationId)!, anchor = model.anchors.find(a => a.id === placement.anchorId)!;
    const item = model.items.find(i => i.key === request.itemKey)!;
    assert.equal(item.quantity, 1); assert.deepEqual(item.componentIds, [anchor.reference.componentId]);
    assert(reference.source.bom.find(b => b.id === anchor.reference.bomId)!.componentIds.includes(anchor.reference.componentId));
  }
  assert.equal(model.items.find(i => i.componentIds[0].endsWith("/box-front"))!.label, "2");
  assert.equal(model.items.find(i => i.componentIds[0].endsWith("/front"))!.label, "3");
});

for (const [count, dimensions] of [[3, { width: 720, height: 740, depth: 430 }], [4, { width: 900, height: 850, depth: 500 }], [5, { width: 1100, height: 1120, depth: 620 }], [4, { width: 1000, height: 920, depth: 560 }]] as const) {
  for (const purpose of ["custom", "workshop", "detailed"] as const) test(`${purpose}, ${count} drawers / ${dimensions.width} mm: actual printed group clearance and preserved intentional occlusion`, () => {
    const { document: d, source } = count === 4 && dimensions.width === 900 && purpose === "custom" ? reference : fixture(count, dimensions, purpose);
    const s = find(d, "EA-001"), view = s.viewports[0], panels = translateDrawingPanels(source.components.filter(p => p.kind === "panel"), view.presentationOffsets!);
    const body = projectedBounds(panels.filter(p => p.assemblyId === "chest/carcass"));
    const boxes = Array.from({ length: count }, (_, i) => projectedBounds(panels.filter(p => p.assemblyId === `chest/drawer-${i + 1}`)));
    boxes.forEach(b => assert((body.min.x - b.max.x) * view.scale >= 14 - 1e-5));
    for (let i = 1; i < count; i++) assert((boxes[i].min.y - boxes[i - 1].max.y) * view.scale >= 14 - 1e-5);
    assert.deepEqual(s.assemblyDiagnostics!.filter(d => d.code !== "intentional-occlusion"), []);
    assert.deepEqual(s.assemblyDiagnostics!.map(d => d.componentIds[0]), Array.from({ length: count }, (_, i) => `chest/drawer-${i + 1}/box-front`));
    assert.equal(s.annotationModel!.items.find(i => i.kind === "assembly")!.quantity, count);
    assert.equal(s.annotationModel!.diagnostics.filter(d => d.itemKey).length, 0);
  });
}

for (const convention of ["first-angle", "third-angle"] as const) test(`${convention}: GA reserves top-right table and aligns real orthographic projections`, () => {
  const { document: d } = fixture(4, undefined, "custom", p => { p.sheet.projectionConvention = convention; });
  const s = find(d, "GA-001"), table = s.assemblyPartsList!;
  assert.equal(table.frame.y, 23); assert.equal(table.frame.x + table.frame.width, s.widthMm - 10); assert(table.fontSize >= 2.5);
  const front = s.viewports.find(v => v.projection === "front")!, top = s.viewports.find(v => v.projection === "top")!, right = s.viewports.find(v => v.projection === "right")!;
  assert.equal(front.frame.x, top.frame.x); assert.equal(front.frame.y, right.frame.y);
  assert(convention === "first-angle" ? top.frame.y > front.frame.y && right.frame.x < front.frame.x : top.frame.y < front.frame.y && right.frame.x > front.frame.x);
  for (const v of s.viewports) assert(!overlaps(v.frame, table.frame));
  for (const b of s.balloons!) assert(!overlaps(balloonBounds(b.center), table.frame));
  assert.deepEqual(validateGADocument(d), []);
});

test("small paper uses justified readable parts-list continuation instead of crowding principal views", () => {
  const d = fixture(4, undefined, "custom", p => { p.sheet.format = "A4"; }).document;
  assert(!find(d, "GA-001").assemblyPartsList); assert(d.sheets.some(s => s.id === "AP-001"));
  for (const s of d.sheets.filter(s => s.assemblyPartsList)) {
    assert(s.assemblyPartsList!.fontSize >= 2.5);
    assert(containsRect({ x: 10, y: 23, width: s.widthMm - 20, height: s.heightMm - 87 }, s.assemblyPartsList!.frame));
  }
});

const workshop = fixture(4, undefined, "workshop").document, detailed = fixture(4, undefined, "detailed").document;
test("Workshop prints every supported assembly relationship as concise source-derived REF information", () => {
  const rows = [...workshopRelationshipRows(workshop.functionalDimensionPlan), ...workshopRelationshipRows({ ...workshop.functionalDimensionPlan, requests: workshop.functionalDimensionPlan.requests.filter(r => ["offset", "relative-position"].includes(r.classification)) }, false)], printed = workshop.sheets.filter(s => s.id.startsWith("WR-")).flatMap(s => s.table!.rows);
  assert(rows.length); assert.equal(printed.filter(r => !r.continuation).length, rows.length);
  const covered = workshop.functionalDimensionPlan.displayGroups.flatMap(g => g.requestIds);
  assert.deepEqual([...new Set(covered)].sort(), workshop.functionalDimensionPlan.requests.filter(r => r.required).map(r => r.id).sort());
  assert.equal(workshop.functionalDimensionCoverage.displayedRequestIds.length, 26);
  assert.deepEqual(workshop.functionalDimensionCoverage.unplacedRequestIds, []);
  const registerText = printed.flatMap(r => r.cells.flat()).join(" ");
  assert(registerText.includes("Box bottom above front")); assert(registerText.includes("24 REF"));
  assert(registerText.includes("Front rear face setback"));
  assert(!workshop.sheets.some(s => /^(SC|FC|ED|HW)-/.test(s.id)));
  assert(find(workshop, "CP-002").viewports.every(v => v.annotations.some(n => n.includes("applied material"))));
});

test("Detailed Engineering prints source diagnostics, supported sections and exact occurrence definitions", () => {
  assert(detailed.sheets.some(s => s.id === "ED-001")); assert(detailed.sheets.some(s => s.id === "SC-001")); assert(detailed.sheets.some(s => s.id === "FC-001"));
  const text = detailed.sheets.filter(s => s.id.startsWith("ED-")).flatMap(s => s.table!.rows.flatMap(r => r.cells.map(c => c.join(" ")))).join(" ");
  reference.source.issues.forEach(i => assert(text.includes(i.code)));
  assert(find(detailed, "CP-002").viewports.every(v => v.annotations.some(n => n.startsWith("Physical occurrences:"))));
  assert.notDeepEqual(find(workshop, "DS-001").viewports.map(v => v.annotations), find(detailed, "DS-001").viewports.map(v => v.annotations));
});

test("purpose selection preserves exact shared numerical information, source revision, quantities and manufacturing requirements", () => {
  assert.deepEqual(dimensionInformation(workshop), dimensionInformation(detailed));
  assert.equal(dimensionInformation(workshop).length, 4 + 87 + workshop.functionalDimensionPlan.requests.length);
  assert(dimensionInformation(workshop).every(d => d.classification !== "inspection"));
  assert.equal(workshop.specificationRevision, detailed.specificationRevision);
  assert.deepEqual(workshop.componentSchedule, detailed.componentSchedule);
  assert.deepEqual(workshop.manufacturing!.rows, detailed.manufacturing!.rows);
  assert.equal(workshop.manufacturingReady, false); assert.equal(detailed.manufacturingReady, false);
  assert.equal(detailed.hardware.approvedPurchasingItems.length, 0);
});

test("purpose registers are revalidated before SVG and PDF; changed values or hidden diagnostics cannot export", async () => {
  for (const d of [workshop, detailed]) {
    const changed = structuredClone(d), s = changed.sheets.find(s => /^(WR|ED)-/.test(s.id))!;
    s.table!.rows[0].cells[0] = ["Invented"];
    assert(validateGADocument(changed).some(i => i.includes("information register")));
    assert.throws(() => plotSheet(changed, s)); await assert.rejects(exportDrawingPDF(changed));
  }
});

test("actual Workshop and Detailed PDFs preserve purpose sheets, exact page counts and physical paper", async () => {
  for (const d of [workshop, detailed]) {
    const pdf = await PDFDocument.load(await exportDrawingPDF(d));
    assert.equal(pdf.getPageCount(), d.sheets.length); assert.equal(d.sheets.length, d === workshop ? 12 : 17);
    assert(Math.abs(pdf.getPage(0).getWidth() - 420 * 72 / 25.4) < 1e-6);
  }
});

test("Custom exact selected-panel navigation remains source-linked and does not add purpose registers", () => {
  const d = reference.document;
  assert(!d.sheets.some(s => /^(WR|ED)-/.test(s.id)));
  const sheets = referencedPanelSheets(d, "chest/drawer-1/front");
  assert(sheets.some(s => s.manufacturingComponentId === "chest/drawer-1/front"));
  assert.deepEqual(referencedPanelSheets(d, "chest/absent"), []);
});

test("phase checkpoint engineering records are retained exactly after presentation corrections", () => {
  const original = JSON.parse(readFileSync("Docs/ux-5ux9c/after/generated/reference/invariants.json", "utf8"));
  assert.deepEqual(reference.source, original.source); assert.deepEqual(reference.properties, original.properties);
  assert.deepEqual(reference.document.componentDimensionPlan.dimensions, original.componentDimensions);
  assert.deepEqual(reference.document.functionalDimensionPlan.requests, original.functionalRequests);
  assert.equal(reference.document.specificationRevision, original.revision);
});

test("an overfull small-paper case retains explicit clearance limits instead of suppressing findings", () => {
  const d = fixture(12, { width: 1000, height: 2640, depth: 500 }, "custom", p => { p.sheet.format = "A4"; }).document;
  const diagnostics = find(d, "EA-001").assemblyDiagnostics!;
  assert(diagnostics.some(d => d.code === "insufficient-clearance"));
  assert.equal(diagnostics.filter(d => d.code === "intentional-occlusion").length, 12);
});


test("only explicitly rigid drawer groups qualify for intentional-occlusion classification", () => {
  const scene = createAssemblyScenes(reference.source, reference.document.assemblyPlan, reference.document.profile).find(s => s.id === "EA-001")!;
  const view = find(reference.document, "EA-001").viewports[0];
  const internal = "chest/drawer-1/box-front";
  assert.equal(assemblyVisibilityDiagnostics(scene, view).find(d => d.componentIds[0] === internal)!.code, "intentional-occlusion");
  const noRigidGroups = { ...scene, rigidAssemblyIds: [] };
  assert.equal(assemblyVisibilityDiagnostics(noRigidGroups, view).find(d => d.componentIds[0] === internal)!.code, "concealed-panel");
});
