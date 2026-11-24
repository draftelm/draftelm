import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { appendCatalogueVersion, catalogueEntrySubject, catalogueReference, catalogueSnapshotFingerprint, createPanelManufacturingDocument, manufacturingFingerprint, mergeManufacturingCatalogue, panelPropertyDraft, parseManufacturingCatalogue, reviewPanelFields, stageCataloguePreset, applyReviewedPanelFields, validateCatalogueEntry, validatePanelManufacturingDocument, resolvePanelManufacturing } from "../src/manufacturing";
import type { CatalogueEntry, CatalogueProduct, ManufacturingCatalogue } from "../src/manufacturing";
import { customProductVersion, emptyCustomProduct, findProducts, productFacts, productUnavailable } from "../src/components/furniture/productSelection";
import { groupReviewChanges, preservedPanelDifferences } from "../src/components/furniture/proposalPresentation";
const catalogue: ManufacturingCatalogue = { schemaVersion: 1, id: "SYNTHETIC-compact", entries: [] };
const id = "chest/drawer-1/front";
const source = generateFurniture(createDemoChestSpecification());
function product(kind: "material" | "edge-treatment" | "finish" = "material") { return customProductVersion(catalogue, [], kind, { ...emptyCustomProduct(), name: "SYNTHETIC product", manufacturer: "SYNTHETIC maker", product: "Sample board", range: "Fixture", type: "Synthetic sheet", decor: "Sample blue", sku: "TEST-ONLY", thickness: "1" }, "demo-sheet", 18, true); }

test("legacy catalogue round-trip preserves exact version fingerprints and does not invent product facts", () => {
  const entry: CatalogueEntry = { id: "legacy", version: 1, name: "Legacy descriptive name", kind: "material", owner: { kind: "project", id: "local" }, syntheticExample: true, specification: { status: "provisional", reason: "Synthetic", value: { kind: "material", stockMaterialId: "demo-sheet", manufacturerCodes: [], supplierCodes: [] } } };
  const before = catalogueSnapshotFingerprint(entry), after = parseManufacturingCatalogue(JSON.stringify({ ...catalogue, entries: [entry] })).entries[0];
  assert.equal(catalogueSnapshotFingerprint(after), before); assert.deepEqual(after, entry);
  assert(productFacts(after).filter(([k]) => k !== "Status").every(([, v]) => v === "Not specified"));
});
for (const kind of ["material", "edge-treatment", "finish"] as const) test(`${kind}: optional typed product details survive immutable pins and local catalogue parsing`, () => {
  const p = product(kind); assert.deepEqual(validateCatalogueEntry(p.entry), []);
  const parsed = parseManufacturingCatalogue(JSON.stringify(p.catalogue)); assert.deepEqual(parsed.entries[0], p.entry);
  assert.equal(catalogueReference(parsed.id, p.entry).entry.specification.status, "provisional");
  assert.equal(p.entry.syntheticExample, true); assert(productFacts(p.entry).some(([k, v]) => k === "Product / SKU reference" && v === "TEST-ONLY"));
});
for (const invalid of [{ schemaVersion: 2 }, { schemaVersion: 1, approved: true }, { schemaVersion: 1, manufacturer: "" }, { schemaVersion: 1, decor: null }, { schemaVersion: 1, sku: "bad\ncode" }]) test(`invalid product metadata is rejected: ${JSON.stringify(invalid)}`, () => {
  const p = product(); if (p.entry.specification.status !== "unassigned") p.entry.specification.value.product = invalid as CatalogueProduct;
  assert(validateCatalogueEntry(p.entry).length);
});
test("changed product facts invalidate same-version supplied evidence and pinned fingerprints", () => {
  const p = product(), e = p.entry; if (e.specification.status === "unassigned") throw Error();
  const value = e.specification.value;
  e.specification = { status: "verified", value, verification: { subjectFingerprint: catalogueEntrySubject(e, value), evidenceRefs: ["SYNTHETIC-EVIDENCE"], reviewedBy: "synthetic-reviewer" } };
  assert.deepEqual(validateCatalogueEntry(e), []); const ref = catalogueReference(p.catalogue.id, e);
  value.product!.decor = "Different supplied decor"; assert(validateCatalogueEntry(e).length); assert.notEqual(catalogueSnapshotFingerprint(e), ref.fingerprint);
});
test("a new custom version never upgrades an applied pin; same-version product conflict is refused", () => {
  const p = product(), pin = catalogueReference(p.catalogue.id, p.entry);
  const next = customProductVersion(p.catalogue, [pin], "material", { ...emptyCustomProduct(), name: p.entry.name, decor: "Different synthetic decor" }, "demo-sheet", 18, true);
  assert.equal(next.entry.version, 2); assert.equal(pin.entry.version, 1);
  const altered = structuredClone(p.catalogue); if (altered.entries[0].specification.status !== "unassigned") altered.entries[0].specification.value.product!.decor = "conflict";
  assert.throws(() => mergeManufacturingCatalogue(p.catalogue, altered, [pin]), /different content/);
});
test("product search uses supplied attributes and supports legacy names without inferring identity", () => {
  const p = product(); assert.equal(findProducts(p.catalogue, "material", "maker blue 18 TEST-ONLY").length, 1);
  assert.equal(findProducts(p.catalogue, "material", "unrecorded oak").length, 0);
  assert.equal(findProducts(p.catalogue, "edge-treatment", "").length, 0);
});
test("product availability only represents implemented source stock/thickness checks", () => {
  const p = product(); assert.equal(productUnavailable(p.entry, "demo-sheet", 18), undefined);
  assert.match(productUnavailable(p.entry, "other", 18)!, /engineering stock/);
  assert.match(productUnavailable(p.entry, "demo-sheet", 12)!, /thickness/);
  assert.equal(productUnavailable(product("edge-treatment").entry, "demo-sheet", 18), undefined);
});
test("custom unknowns stay omitted; incomplete generic treatment never gains a SKU, thickness or approval", () => {
  const p = customProductVersion(catalogue, [], "edge-treatment", { ...emptyCustomProduct(), name: "SYNTHETIC incomplete" }, "demo-sheet", 18, false);
  assert(p.entry.specification.status === "provisional"); assert.equal(p.entry.specification.value.product?.sku, undefined);
  assert.equal("nominalThicknessMm" in p.entry.specification.value, false); assert.equal("specificationId" in p.entry.specification.value, false);
});
for (const thickness of ["0", "-1", "NaN", "Infinity"]) test(`invalid custom treatment thickness ${thickness} cannot become a catalogue entry`, () => {
  assert.throws(() => customProductVersion(catalogue, [], "edge-treatment", { ...emptyCustomProduct(), name: "SYNTHETIC invalid", thickness }, "demo-sheet", 18, false));
});
test("compact review groups identical comparisons without merging occurrences or omitting differing old specifications", () => {
  const document = createPanelManufacturingDocument(source), draft = panelPropertyDraft(document.panels.find(p => p.componentId === id)!); draft.grain = "longitudinal";
  const proposal = { referenceId: id, componentIds: [id, "chest/drawer-2/front", "chest/drawer-3/front", "chest/drawer-4/front"], fields: ["grain" as const], draft };
  const review = reviewPanelFields(document, source, proposal, catalogue), before = manufacturingFingerprint(review), grouped = groupReviewChanges(review);
  assert.equal(grouped.length, 1); assert.equal(grouped[0].componentIds.length, 4); assert.equal(manufacturingFingerprint(review), before);
  const changed = structuredClone(review); changed.rows[1].changes[0].before = { status: "provisional", value: { direction: "transverse", sense: "either" }, reason: "Existing different requirement" };
  assert.equal(groupReviewChanges(changed).length, 2); assert.equal(changed.rows.length, 4);
});
test("product metadata applies through existing field commands without changing geometry, IDs, variants or readiness", () => {
  const p = product(), document = createPanelManufacturingDocument(source), record = document.panels.find(p => p.componentId === id)!;
  const draft = stageCataloguePreset(panelPropertyDraft(record), catalogueReference(p.catalogue.id, p.entry), { kind: "material" });
  const proposal = { referenceId: id, componentIds: [id], fields: ["material" as const], draft }, review = reviewPanelFields(document, source, proposal, p.catalogue, true);
  const applied = applyReviewedPanelFields(document, source, proposal, p.catalogue, review, true, true);
  assert(validatePanelManufacturingDocument(applied, source).valid); assert.equal(applied.manufacturingReady, false);
  assert.deepEqual(applied.panels.map(p => p.componentId), document.panels.map(p => p.componentId)); assert.equal(applied.panels.length, 29);
  const changed = applied.panels.find(p => p.componentId === id)!; assert.deepEqual(changed.edges, record.edges); assert.deepEqual(changed.faces, record.faces);
  assert.equal(resolvePanelManufacturing(source, applied).approvedManufacturingData, false);
  const newer = appendCatalogueVersion(p.catalogue, { ...structuredClone(p.entry), version: 2 });
  assert.throws(() => applyReviewedPanelFields(applied, source, proposal, newer, review, true, true), /Review and confirm/);
});

test("unselected per-panel treatment exceptions remain visible and unchanged in a compact review", () => {
  const document = createPanelManufacturingDocument(source), first = document.panels.find(p => p.componentId === id)!;
  const exception = document.panels.find(p => p.componentId === "chest/drawer-4/front")!;
  exception.edges.find(e => e.edgeId.endsWith(":v-min"))!.treatment = { status: "provisional", value: { kind: "none" }, reason: "Explicit synthetic individual exception" };
  const before = manufacturingFingerprint(document), draft = panelPropertyDraft(first); draft.grain = "longitudinal";
  const proposal = { referenceId: id, componentIds: document.panels.filter(p => /drawer-\d+\/front$/.test(p.componentId)).map(p => p.componentId), fields: ["grain" as const], draft };
  const review = reviewPanelFields(document, source, proposal, catalogue), differences = preservedPanelDifferences(document, review);
  assert.deepEqual(differences.map(d => d.field), ["edge:v-min"]); assert.equal(differences[0].members.length, 4);
  assert.equal(manufacturingFingerprint(document), before);
  const applied = applyReviewedPanelFields(document, source, proposal, catalogue, review, true);
  assert.deepEqual(applied.panels.find(p => p.componentId === exception.componentId)!.edges, exception.edges);
});
