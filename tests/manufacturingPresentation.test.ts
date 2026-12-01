import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { createPanelManufacturingDocument } from "../src/manufacturing";
import { generateDrawingDocument, getDrawingProfile, parseDrawingProfile, plotSheet, validateGADocument } from "../src/drawings";
import type { PlotEntity } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { manufacturingSheetRegions, PAPER_DIMENSIONS_MM, formatManufacturingNumber } from "../src/drawings/presentation";
import { assessManufacturingPresentation, assertPlotInsidePage, measuredPlotBounds } from "../src/drawings/presentationValidation";
import { projectPoint } from "../src/drawings/projections";
import { balanceSchedulePages, formatNominalScheduleCell, paginateManufacturingTable } from "../src/drawings/manufacturing";
import { exportDrawingPDF, MM_TO_PT } from "../src/drawings/pdf";
import { resolveDrawingStyle } from "../src/drawings/style";
import { plotProjectionSymbol } from "../src/drawings/projectionSymbol";
import { titleBlockExtraHeight } from "../src/drawings/layout";

function fixture(count = 4, convention: "first-angle" | "third-angle" = "first-angle") {
  const spec = createDemoChestSpecification(); spec.drawerCount = count;
  if (count === 3) spec.dimensions = { width: 720, height: 740, depth: 430 };
  if (count === 5) spec.dimensions = { width: 1100, height: 1120, depth: 620 };
  const source = generateFurniture(spec), properties = createPanelManufacturingDocument(source), profile = manufacturingWorkflowProfile(getDrawingProfile()); profile.sheet.projectionConvention = convention;
  const result = generateDrawingDocument(source, profile, undefined, { properties, requestedPanelIds: ["chest/drawer-1/front"], syntheticExample: false });
  assert(result.document, result.issues.join("; "));
  return { source, properties, profile, document: result.document };
}
const reference = fixture();
for (const format of ["A4", "A3", "A2", "A1"] as const) test(`${format}: physical frame, drawing and title regions are disjoint and bounded`, () => {
  const p = PAPER_DIMENSIONS_MM[format], r = manufacturingSheetRegions(p, 20);
  assert.equal(r.frame.x, 10); assert.equal(r.frame.width, p.width - 20);
  assert(r.drawing.y + r.drawing.height < r.notesY);
  assert(r.notesY < r.title.y); assert.equal(r.title.y + r.title.height, p.height - 10);
});
test("A0 architecture dimensions do not imply implemented profile support", () => {
  assert.deepEqual(PAPER_DIMENSIONS_MM.A0, { width: 1189, height: 841 });
  const p = { ...reference.profile, sheet: { ...reference.profile.sheet, format: "A0" } };
  assert.equal(parseDrawingProfile(p).profile, null);
});
for (const convention of ["first-angle", "third-angle"] as const) test(`${convention}: actual view placement and named asymmetric geometry agree`, () => {
  const { document: d } = fixture(4, convention), views = d.sheets[0].viewports;
  const front = views.find(v => v.projection === "front")!, top = views.find(v => v.projection === "top")!, right = views.find(v => v.projection === "right")!;
  assert.equal(front.frame.x, top.frame.x);
  assert(convention === "first-angle" ? top.frame.y > front.frame.y && right.frame.x < front.frame.x : top.frame.y < front.frame.y && right.frame.x > front.frame.x);
  assert.deepEqual(projectPoint({ x: 13, y: 29, z: 47 }, "right"), { x: 47, y: 29 });
  assert.deepEqual(projectPoint({ x: 13, y: 29, z: 47 }, "top"), { x: 13, y: 47 });
  const texts = plotSheet(d, d.sheets[0]).filter(e => e.kind === "text").map(e => e.text);
  assert(texts.includes(convention === "first-angle" ? "FIRST-ANGLE" : "THIRD-ANGLE"));
  assert.equal(front.scale, top.scale); assert.equal(front.scale, right.scale);
});
test("fresh UK Manufacturing defaults do not reinterpret a saved third-angle profile", () => {
  const p = getDrawingProfile(); p.sheet.projectionConvention = "third-angle";
  assert.equal(manufacturingWorkflowProfile(p).sheet.projectionConvention, "first-angle");
  assert.equal(parseDrawingProfile(p).profile!.sheet.projectionConvention, "third-angle");
});
test("line hierarchy, hidden/centre dashes and physical dimensions remain distinct", () => {
  const s = resolveDrawingStyle(reference.profile).strokes;
  assert(s.border.width > s["visible-outline"].width); assert(s["visible-outline"].width > s.dimension.width);
  assert(s["section-cut"].width > s["visible-outline"].width); assert(s.hatch.width < s.dimension.width);
  assert(s["table-header"].width > s.table.width); assert(s.hidden.dash!.length === 2); assert(s.centre.dash!.length === 4);
  assert.equal(s["edge-treatment"].width, 0.5);
});
test("ordinary exploded titles are complete, approval/issue fields truthful, and notes remain legible", () => {
  const d = reference.document, sheet = d.sheets.find(s => s.id === "EA-001")!, entities = plotSheet(d, sheet);
  const text = entities.filter(e => e.kind === "text");
  assert(text.some(e => e.text === sheet.metadata.subject));
  assert(text.some(e => e.text === "APPROVAL: Not recorded")); assert(text.some(e => e.text === "ISSUE DATE: Not recorded"));
  const title = manufacturingSheetRegions({ width: sheet.widthMm, height: sheet.heightMm }, titleBlockExtraHeight(sheet.metadata)).title;
  assert(text.filter(e => e.at.y < title.y && !e.sourceId).every(e => e.size >= 2.5));
});
test("decimal policy preserves fine engineering values, removes only computation noise and never changes input numbers", () => {
  for (const [n, expected] of [[0.0000004, "0.0000004"], [12.12345678, "12.12345678"], [1e-9, "0.000000001"], [838.5999999999999, "838.6"], [12.699999999999932, "12.7"], [-0, "0"], [518, "518"]] as const) assert.equal(formatManufacturingNumber(n), expected);
  assert.throws(() => formatManufacturingNumber(Infinity)); assert.throws(() => formatManufacturingNumber(NaN));
});
test("finer nominal dimension values stay linked to their exact source and printed value", () => {
  const spec = createDemoChestSpecification(); spec.dimensions.width = 900.0000004;
  const source = generateFurniture(spec), result = generateDrawingDocument(source), d = result.document!; assert(d, result.issues.join("; "));
  const dimension = d.gaPlan.dimensions.find(d => d.id === "overall-width")!;
  assert.equal(dimension.valueMm, spec.dimensions.width);
  assert(d.sheets.flatMap(s => plotSheet(d, s)).some(e => e.kind === "text" && e.sourceId === dimension.id && e.text === "900.0000004"));
});
test("reference schedule pages conserve exact ordered rows, ten fields and quantities while balancing whitespace", () => {
  const d = reference.document, tables = d.sheets.filter(s => s.id.startsWith("MS-")).map(s => s.table!);
  assert.equal(tables.length, 4); const rows = tables.flatMap(t => t.rows);
  assert.equal(rows.length, 29); assert(rows.every(r => r.cells.length === 10));
  assert.deepEqual(rows.map(r => r.bomId), d.manufacturing!.rows.map(r => r.id));
  assert.equal(rows.reduce((n, r) => n + Number(r.cells[2].join("")), 0), 29);
  assert(Math.max(...tables.map(t => t.rows.length)) - Math.min(...tables.map(t => t.rows.length)) <= 1);
  assert(tables.every(t => t.headerHeight + t.rows.reduce((n, r) => n + r.height, 0) <= t.frame.height));
});
test("long table fragments preserve continuation text and print quantity once", () => {
  const tables = paginateManufacturingTable([{ label: "Identity", width: 30 }, { label: "Qty", width: 15 }], [{ id: "exact", cells: ["W".repeat(1200), "7"] }], { x: 10, y: 23, width: 45, height: 65 }, 1);
  const balanced = balanceSchedulePages(tables); assert.deepEqual(balanced, tables);
  assert.equal(balanced.flatMap(t => t.rows).flatMap(r => r.cells[0]).join(""), "W".repeat(1200));
  assert.equal(balanced.flatMap(t => t.rows).flatMap(r => r.cells[1]).join(""), "7");
});
for (const count of [3, 4, 5]) test(`${count} drawers: new presentation preserves historical exact engineering records`, () => {
  const { document: d, source, properties } = count === 4 ? reference : fixture(count);
  const key = count === 4 ? "reference" : count === 3 ? "three-drawers" : "five-drawers";
  const baseline = JSON.parse(readFileSync(`Docs/ux-5ux9c/before/generated/${key}/invariants.json`, "utf8"));
  assert.deepEqual(source, baseline.source); assert.deepEqual(properties, baseline.properties);
  assert.deepEqual(d.componentDimensionPlan.dimensions, baseline.componentDimensions);
  assert.deepEqual(d.gaPlan.dimensions, baseline.gaDimensions);
  assert.deepEqual(d.functionalDimensionPlan.requests, baseline.functionalRequests);
  assert.deepEqual(JSON.parse(JSON.stringify(d.componentSchedule)), baseline.componentSchedule);
  assert.equal(d.manufacturingReady, false); assert.equal(d.componentDimensionPlan.dimensions.length, 3 * (5 + 6 * count));
  assert.equal(d.functionalDimensionCoverage.unplacedRequestIds.length, 0);
});
for (const mutation of ["revision", "number", "status", "paper"] as const) test(`altered printed ${mutation} cannot export as the bound document`, async () => {
  const d = structuredClone(reference.document), s = d.sheets[0];
  if (mutation === "revision") s.metadata.revision = "FABRICATED";
  if (mutation === "number") s.metadata.number = 99;
  if (mutation === "status") s.metadata.status = "Released" as typeof s.metadata.status;
  if (mutation === "paper") s.widthMm = 421;
  assert(validateGADocument(d).some(i => i.includes("identification"))); assert.throws(() => plotSheet(d, s)); await assert.rejects(exportDrawingPDF(d));
});
test("print audit detects text collisions and dimension crossings instead of hiding essential dimensions", () => {
  const s = reference.document.sheets[0], sourceId = s.viewports.flatMap(v => v.dimensions)[0].id;
  const entities: PlotEntity[] = [{ kind: "text", at: { x: 30, y: 40 }, text: "900", size: 2.5, sourceId }, { kind: "text", at: { x: 30, y: 40 }, text: "518", size: 2.5 }, { kind: "line", from: { x: 25, y: 39 }, to: { x: 45, y: 39 }, role: "dimension", strokeRole: "dimension", width: 0.18 }];
  const report = assessManufacturingPresentation(s, entities);
  assert(report.findings.some(f => f.kind === "text-collision")); assert(report.findings.some(f => f.kind === "dimension-text-crossing")); assert.equal(entities.length, 3);
});
test("actual font advances and rotated text are bounded at the physical PDF page", () => {
  const sheet = reference.document.sheets[0], e: PlotEntity = { kind: "text", text: "850", at: { x: 20, y: 30 }, align: "middle", rotation: -90, size: 2.5 };
  const b = measuredPlotBounds(e, 6); assert(Math.abs(b.height - 6) < 1e-9); assert(Math.abs(b.width - 3) < 1e-9); assertPlotInsidePage(sheet, e, 6);
  assert.throws(() => assertPlotInsidePage(sheet, { ...e, at: { x: -5, y: 0 } }, 6));
});
test("real PDF preserves A3 physical size, actual sheet order/count and preliminary identity", async () => {
  const pdf = await PDFDocument.load(await exportDrawingPDF(reference.document)); assert.equal(pdf.getPageCount(), 16);
  assert(pdf.getPages().every(p => Math.abs(p.getWidth() - 420 * MM_TO_PT) < 1e-6 && Math.abs(p.getHeight() - 297 * MM_TO_PT) < 1e-6));
  assert(pdf.getSubject()!.includes("not for manufacture"));
  reference.document.sheets.forEach((s, i) => { assert.equal(s.metadata.number, i + 1); assert.equal(s.metadata.total, 16); });
});
// Golden hashes are adopted only after actual SVG/PDF inspection; the historical
// sixteen outputs remain separately preserved and are never overwritten here.
test("reviewed 5D.5C.2 Manufacturing fixture matches all sixteen legacy reference plots", async () => {
  const { createHash } = await import("node:crypto");
  const expected = JSON.parse(readFileSync("tests/fixtures/manufacturing-output-integration-v1.json", "utf8")).cases.find((c: { key: string }) => c.key === "reference");
  assert.deepEqual(reference.document.sheets.map(s => ({ id: s.id, entitySha256: createHash("sha256").update(JSON.stringify(plotSheet(reference.document, s))).digest("hex") })), expected.sheets);
});

test("projection schematic changes with the actual convention and never changes source geometry", () => {
  for (const convention of ["first-angle", "third-angle"] as const) {
    const symbol = plotProjectionSymbol(convention, { x: 0, y: 10 });
    const circle = symbol.find(e => e.kind === "circle")!;
    const cone = symbol.find(e => e.kind === "line" && e.strokeRole === "visible-outline")!;
    assert(circle.kind === "circle" && cone.kind === "line");
    assert(convention === "first-angle" ? circle.center.x > cone.to.x : circle.center.x < cone.from.x);
  }
});
test("witness-line interruptions protect small reference labels without losing measured spans", () => {
  const d = reference.document;
  for (const s of d.sheets) {
    const report = assessManufacturingPresentation(s, plotSheet(d, s));
    assert.deepEqual(report.findings.filter(f => f.kind === "dimension-text-crossing"), [], s.id);
  }
  assert.equal(d.functionalDimensionCoverage.displayedRequestIds.length, 26);
});

test("long supplied company metadata wraps inside existing A4 extra rows without collisions", () => {
  const { source, properties, profile } = fixture(); profile.sheet.format = "A4";
  profile.titleBlock.companyName = "W".repeat(60);
  profile.titleBlock.additionalFields = [{ label: "Reference", value: "R".repeat(60) }];
  const output = generateDrawingDocument(source, profile, undefined, { properties, requestedPanelIds: [], syntheticExample: false });
  assert(output.document, output.issues.join("; "));
  for (const sheet of output.document.sheets) {
    const entities = plotSheet(output.document, sheet), text = entities.filter(e => e.kind === "text");
    assert.equal(text.filter(e => /^W+$/.test(e.text)).map(e => e.text).join(""), "W".repeat(60));
    assert.equal(text.filter(e => /^R+$/.test(e.text)).map(e => e.text).join(""), "R".repeat(60));
    assert.deepEqual(assessManufacturingPresentation(sheet, entities).findings.filter(f => f.kind === "text-collision"), [], sheet.id);
  }
});

test("schedule nominal formatting cleans numeric noise without changing the applied row or supplier text", () => {
  assert.equal(formatNominalScheduleCell("1014.5999999999999 x 124 x 12"), "1014.6 x 124 x 12");
  assert.equal(formatNominalScheduleCell("12.12345678 x 20 x 6"), "12.12345678 x 20 x 6");
  assert.equal(formatNominalScheduleCell("Supplier 1014.5999999999999"), "Supplier 1014.5999999999999");
  const { document } = fixture(5), row = document.manufacturing!.rows.find(r => r.cells[3].includes("1014.599"))!;
  assert(row); const captured = row.cells[3];
  const printed = document.sheets.flatMap(s => s.table?.rows ?? []).find(r => r.bomId === row.id)!;
  assert(printed.cells[3].join(" ").includes("1014.6")); assert.equal(row.cells[3], captured);
});

for (const target of ["title", "view"] as const) test(`altered ${target} scale cannot misrepresent the actual paper transform`, () => {
  const d = structuredClone(reference.document), s = d.sheets[0];
  if (target === "title") s.metadata.scale = "1:1";
  else s.viewports[0].scaleLabel = "1:1";
  assert(validateGADocument(d).some(i => i.includes("printed scale"))); assert.throws(() => plotSheet(d, s));
});

test("wrapped nominal panel notes retain their applied-property distinction at readable text size", () => {
  const d = reference.document;
  for (const sheet of d.sheets.filter(s => s.id.startsWith("CP-"))) {
    const text = plotSheet(d, sheet).filter(e => e.kind === "text").map(e => e.text);
    assert(text.join(" ").includes("applied manufacturing requirements are separate"), sheet.id);
    assert(!text.some(t => t.includes("grain and edge treatment")), sheet.id);
  }
});
