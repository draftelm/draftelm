import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { applyPanelPropertyDraft, createPanelManufacturingDocument, manufacturingFingerprint, panelPropertyDraft, syntheticPanelExample } from "../src/manufacturing";
import { generateDrawingDocument, getDrawingProfile, parseDrawingProfile, plotSheet } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
import { customiseDrawingPackage, drawingPurpose, packageExclusions, packageManufacturingInput, referencedPanelSheets, selectDrawingPackage } from "../src/drawings/outputPackages";
import { createProjectFile, parseProjectFile, serializeProjectFile } from "../src/project/projectFile";
import type { ProjectContent } from "../src/project/projectFile";
import { loadDrawingPreferences, saveDrawingPreferences } from "../src/drawings/preferences";
import { canNavigateManufacturing, createManufacturingReview } from "../src/manufacturing/reviewIssues";
import { exportDrawingPDF } from "../src/drawings/pdf";
import { PDFDocument } from "pdf-lib";
const id = "chest/drawer-1/front", other = "chest/carcass/back";
function fixture() {
  const specification = createDemoChestSpecification(), result = generateFurniture(specification), properties = createPanelManufacturingDocument(result), profile = manufacturingWorkflowProfile(getDrawingProfile());
  return { specification, result, properties, profile, input: { properties, requestedPanelIds: [id], syntheticExample: false, panelViews: { [id]: { face: "b" as const, rotation: 90 as const } } } };
}
for (const purpose of ["workshop", "detailed", "custom"] as const) test(`${purpose}: schema-v1 project restores exact contents, applied data and deterministic vectors`, () => {
  const f = fixture(), profile = selectDrawingPackage(f.profile, purpose);
  const content: ProjectContent = { identity: { id: "SYNTHETIC-packages", name: "SYNTHETIC drawing packages" }, specification: f.specification, manufacturing: { properties: f.properties, catalogue: { schemaVersion: 1, id: "test", entries: [] }, beforeExample: null, syntheticExample: false, panelViews: f.input.panelViews, drawing: { baseProfileId: "furniture-workshop", profile }, mode: "basic", area: "drawings" }, presentation: { workspace: "manufacturing", selectedIds: [id], activeId: id }, recovery: null };
  const file = createProjectFile(content, 4), restored = parseProjectFile(serializeProjectFile(file));
  assert.equal(restored.file.schemaVersion, 1); assert.equal(drawingPurpose(restored.file.manufacturing.drawing.profile), purpose);
  assert.deepEqual(restored.file.manufacturing, content.manufacturing);
  const a = generateDrawingDocument(f.result, profile, undefined, packageManufacturingInput(profile, f.input)).document!;
  const b = generateDrawingDocument(restored.result, restored.file.manufacturing.drawing.profile, undefined, packageManufacturingInput(profile, { ...f.input, properties: restored.file.manufacturing.properties })).document!;
  assert(a && b); assert.deepEqual(a.sheets.map(s => s.id), b.sheets.map(s => s.id)); a.sheets.forEach((s, i) => assert.deepEqual(plotSheet(a, s), plotSheet(b, b.sheets[i])));
});
for (const purpose of ["workshop", "detailed"] as const) test(`${purpose}: selection preserves company, revision, format, projection and source without aliasing`, () => {
  const f = fixture(); f.profile.titleBlock.companyName = "SYNTHETIC company"; f.profile.numbering.revision = "D"; f.profile.sheet.format = "A2"; f.profile.sheet.projectionConvention = "first-angle";
  const before = manufacturingFingerprint(f), p = selectDrawingPackage(f.profile, purpose);
  assert.equal(drawingPurpose(p), purpose); assert.deepEqual(p.titleBlock, f.profile.titleBlock); assert.deepEqual(p.sheet, f.profile.sheet); assert.deepEqual(p.numbering, f.profile.numbering); assert.deepEqual(p.extensions, f.profile.extensions); assert.equal(manufacturingFingerprint(f), before);
  assert(parseDrawingProfile(p).profile); p.titleBlock.projectName = "Changed"; assert.notEqual(f.profile.titleBlock.projectName, "Changed");
});
test("Workshop intentionally excludes functional duplication, sections, hardware and detailed property tables", () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, "workshop"), d = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, f.input)).document!;
  assert(d); assert(d.sheets.some(s => s.id.startsWith("EA-"))); assert(d.sheets.some(s => s.id.startsWith("CP-"))); assert(d.sheets.some(s => s.id.startsWith("MS-")));
  assert(!d.sheets.some(s => s.id.startsWith("HW-"))); assert.equal(d.sectionPresentation, null); assert.equal(d.functionalDimensionCoverage.displayedRequestIds.length, 26);
  assert(packageExclusions(p, d).includes("detailed panel property tables")); assert(packageExclusions(p, d).includes("contextual assembly sections")); assert.equal(d.reconciliation.panelQuantity, 29); assert.equal(d.componentDimensionCoverage.displayedDimensionIds.length, 87);
});
test("Detailed Engineering includes implemented sections, all 26 relationships and unverified hardware schedule", () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, "detailed"), d = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, f.input)).document!;
  assert(d.sectionPresentation); assert.equal(d.functionalDimensionCoverage.displayedRequestIds.length, 26); assert(d.sheets.some(s => s.id.startsWith("HW-"))); assert.equal(d.manufacturingReady, false); assert.deepEqual(d.hardware.approvedPurchasingItems, []);
});
test("Original configuration stays at 16 sheets with unchanged source/profile and every vector", () => {
  const f = fixture(), original = structuredClone(f), custom = selectDrawingPackage(f.profile, "custom"); assert.deepEqual(custom, f.profile); assert.equal(packageManufacturingInput(custom, f.input), f.input);
  const a = generateDrawingDocument(f.result, f.profile, undefined, f.input).document!, b = generateDrawingDocument(f.result, custom, undefined, f.input).document!;
  assert.equal(a.sheets.length, 16); assert.equal(a.componentDimensionCoverage.displayedDimensionIds.length, 87); assert.equal(a.functionalDimensionCoverage.displayedRequestIds.length, 26);
  a.sheets.forEach((s, i) => assert.deepEqual(plotSheet(a, s), plotSheet(b, b.sheets[i]))); assert.deepEqual(f, original);
});
test("Custom keeps selected recipe contents unchanged, and modified named content cannot masquerade as a preset", () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, "workshop"), c = selectDrawingPackage(p, "custom"); assert.deepEqual(c.contents, p.contents); assert.equal(drawingPurpose(c), "custom");
  p.contents.contextualSections = true; assert.equal(drawingPurpose(p), "custom"); assert.equal(drawingPurpose(customiseDrawingPackage(p)), "custom");
});
test("recipe classification is independent of JSON key order; future recipes reject and ordinary custom IDs retain literal settings", () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, "workshop"); p.contents = Object.fromEntries(Object.entries(p.contents).reverse()) as typeof p.contents; assert.equal(drawingPurpose(p), "workshop"); p.id = "draftelm-workshop-v2"; assert.equal(parseDrawingProfile(p).profile, null); p.id = "company-custom-profile"; assert.equal(drawingPurpose(p), "custom"); assert(parseDrawingProfile(p).profile);
});
for (const purpose of ["workshop", "detailed", "custom"] as const) test(`${purpose}: local preference save/load retains package identity without a new preference schema`, () => {
  const p = purpose === "custom" ? customiseDrawingPackage(selectDrawingPackage(fixture().profile, "workshop")) : selectDrawingPackage(fixture().profile, purpose), data = new Map<string, string>(), storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
  saveDrawingPreferences(storage, p, "furniture-workshop"); const loaded = loadDrawingPreferences(storage); assert.deepEqual(loaded.profile, p); assert.equal(drawingPurpose(loaded.profile!), purpose);
});
test("named packages ignore unrelated inspection and include every edited physical occurrence individually", () => {
  const f = fixture(); let properties = syntheticPanelExample(f.properties, f.result, id); properties = syntheticPanelExample(properties, f.result, other);
  const p = selectDrawingPackage(f.profile, "workshop"), input = { ...f.input, properties, syntheticExample: true }, views = { ...f.input.panelViews, [other]: { face: "a" as const, rotation: 180 as const } };
  const a = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, input, views)).document!, b = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, { ...input, requestedPanelIds: ["chest/drawer-4/bottom"] }, views)).document!;
  assert.deepEqual([...new Set(a.sheets.flatMap(s => s.manufacturingComponentId ? [s.manufacturingComponentId] : []))].sort(), [id, other].sort()); assert.deepEqual(a, b); assert.equal(a.manufacturing?.panelViews?.[other].rotation, 180);
});
test("Custom selected-only mode honours an explicit existing inspected occurrence", () => {
  const f = fixture(), p = customiseDrawingPackage(selectDrawingPackage(f.profile, "workshop")); p.contents.manufacturingOutput!.panelScope = "selected";
  assert.deepEqual(packageManufacturingInput(p, f.input)?.requestedPanelIds, [id]);
  const d = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, f.input)).document!; assert.equal(d.sheets.find(s => s.manufacturingComponentId)?.manufacturingComponentId, id);
});
test("sheet navigation uses exact generated references, never a guessed property/section or absent identity", () => {
  const f = fixture(), d = generateDrawingDocument(f.result, f.profile, undefined, f.input).document!;
  const sheets = referencedPanelSheets(d, id); assert(sheets.some(s => s.manufacturingComponentId === id));
  for (const s of sheets) assert(s.manufacturingComponentId === id || s.viewports.some(v => v.references.some(r => r.componentId === id)));
  assert.deepEqual(referencedPanelSheets(d, "missing"), []); assert.deepEqual(referencedPanelSheets(null, id), []);
});
test("drawing issue links reuse original evidence, keep optional notes informational and reject stale proof", () => {
  const f = fixture(), review = createManufacturingReview(f.result, f.properties), issue = review.issues.find(i => !i.generic && i.target.category === "material")!, request = { ...review.proof, componentId: id, target: issue.target };
  assert(canNavigateManufacturing(request, f.result, f.properties)); assert(review.issues.filter(i => i.evidence.some(e => e.path === "otherRequirements")).every(i => i.category === "information"));
  const draft = panelPropertyDraft(f.properties.panels.find(p => p.componentId === id)!); draft.materialDescription = "SYNTHETIC applied revision";
  assert(!canNavigateManufacturing(request, f.result, applyPanelPropertyDraft(f.properties, f.result, [id], draft)));
});
for (const purpose of ["workshop", "detailed"] as const) test(`${purpose}: draft PDF pages exactly match generated preview and carry preliminary markings`, async () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, purpose), d = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, f.input)).document!;
  assert(d.sheets.every(s => s.metadata.status === "PRELIMINARY - NOT FOR MANUFACTURE" && plotSheet(d, s).some(e => e.kind === "text" && e.text.includes("NOT FOR MANUFACTURE"))));
  const pdf = await PDFDocument.load(await exportDrawingPDF(d)); assert.equal(pdf.getPageCount(), d.sheets.length); assert.match(pdf.getSubject()!, /not for manufacture/);
  assert.equal(d.manufacturingReady, false); assert(d.hardware.allowances.every(a => a.purchasingQuantity === 0));
});
for (const count of [1, 3, 6]) test(`${count} drawers: package previews count actual generated sheets and quantities`, () => {
  const f = fixture(); f.specification.drawerCount = count; if (count > 4) f.specification.dimensions.height = 1400; const source = generateFurniture(f.specification), properties = createPanelManufacturingDocument(source);
  for (const purpose of ["workshop", "detailed"] as const) { const p = selectDrawingPackage(f.profile, purpose), d = generateDrawingDocument(source, p, undefined, { properties, requestedPanelIds: [], syntheticExample: false }).document!; assert(d); assert.equal(d.reconciliation.panelQuantity, 5 + 6 * count); d.sheets.forEach((s, i) => { assert.equal(s.metadata.number, i + 1); assert.equal(s.metadata.total, d.sheets.length); }); }
});
test("invalid source, stale applied document and empty Custom cannot expose a current package", () => {
  const f = fixture(), p = selectDrawingPackage(f.profile, "workshop"); f.specification.dimensions.width = 1000; const changed = generateFurniture(f.specification);
  assert.equal(generateDrawingDocument(changed, p, undefined, packageManufacturingInput(p, f.input)).document, null);
  assert.deepEqual(packageExclusions(p, null), ["Contents unavailable until the current inputs validate."]);
  const c = customiseDrawingPackage(p); c.contents = { ...c.contents, assemblyViews: [], assemblySheets: { exploded: false, drawers: false, carcass: false }, componentDrawings: false, cuttingList: { include: false, placement: "after-components" }, hardwareSchedule: false }; assert.equal(generateDrawingDocument(f.result, c, undefined, f.input).document, null);
});

test("version-1 package contents match explicit new reference fixtures without replacing the original profile baseline", async () => {
  const { readFileSync } = await import("node:fs"), expected = JSON.parse(readFileSync("tests/fixtures/purpose-drawing-packages-v1.json", "utf8"));
  const f = fixture();
  for (const purpose of ["workshop", "detailed"] as const) {
    const p = selectDrawingPackage(f.profile, purpose), d = generateDrawingDocument(f.result, p, undefined, packageManufacturingInput(p, f.input)).document!;
    assert.deepEqual(d.sheets.map(s => ({ id: s.id, subject: s.metadata.subject, format: s.format, status: s.metadata.status })), [...expected.packages[purpose].slice(0, 4), { id: purpose === "workshop" ? "WR-001" : "ED-001", subject: purpose === "workshop" ? "Workshop assembly relationship register" : "Engineering source and unresolved requirements", format: "A3", status: "PRELIMINARY - NOT FOR MANUFACTURE" }, ...(purpose === "detailed" ? [{ id: "ED-002", subject: "Engineering source and unresolved requirements", format: "A3", status: "PRELIMINARY - NOT FOR MANUFACTURE" }] : []), ...expected.packages[purpose].slice(4)]);
  }
});
