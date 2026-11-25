import test from "node:test";
import assert from "node:assert/strict";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";
import { assertGuidedRoleScope, manufacturingComponentGroups, manufacturingNavigationGroups, manufacturingPanelRole, createPanelManufacturingDocument, manufacturingFingerprint as fingerprint, panelPropertyDraft, reviewPanelFields, applyReviewedPanelFields, createPanelTopology, panelFaceView, resolvePanelManufacturing, stageCataloguePreset, catalogueReference } from "../src/manufacturing";
import type { ManufacturingCatalogue, PanelManufacturingDocument, PanelProposalField } from "../src/manufacturing";
import { createProjectFile, parseProjectFile, serializeProjectFile } from "../src/project/projectFile";
import type { ProjectContent } from "../src/project/projectFile";
import { getDrawingProfile, generateDrawingDocument, plotSheet } from "../src/drawings";
import { manufacturingWorkflowProfile } from "../src/drawings/manufacturingOutput";
const empty: ManufacturingCatalogue = { schemaVersion: 1, id: "SYNTHETIC-all-roles", entries: [] };
function fixture(count = 4, width = 900) { const specification = createDemoChestSpecification(); specification.drawerCount = count; specification.dimensions.width = width; if (count > 4) specification.dimensions.height = 200 * count + 50; const source = generateFurniture(specification), properties = createPanelManufacturingDocument(source); return { specification, source, properties }; }
function commit(f: ReturnType<typeof fixture>, properties: PanelManufacturingDocument, referenceId: string, componentIds: string[], fields: PanelProposalField[], patch: (d: ReturnType<typeof panelPropertyDraft>) => void) {
  assertGuidedRoleScope(f.source, referenceId, componentIds); const draft = panelPropertyDraft(properties.panels.find(p => p.componentId === referenceId)!); patch(draft);
  const proposal = { referenceId, componentIds, fields, draft }, review = reviewPanelFields(properties, f.source, proposal, empty, true);
  assert(!review.issues.some(i => i.blocking), JSON.stringify(review.issues)); return applyReviewedPanelFields(properties, f.source, proposal, empty, review, true, true);
}
function content(f = fixture()): ProjectContent { return { identity: { id: "SYNTHETIC-roles-project", name: "SYNTHETIC all groups" }, specification: f.specification, manufacturing: { properties: f.properties, syntheticExample: true, beforeExample: null, catalogue: empty, panelViews: {}, drawing: { profile: manufacturingWorkflowProfile(getDrawingProfile()), baseProfileId: "furniture-workshop" }, mode: "basic", area: "panels" }, presentation: { workspace: "manufacturing", selectedIds: ["chest/carcass/back"], activeId: "chest/carcass/back" }, recovery: null }; }

test("four user groups partition reference 4 + 4 + 1 + 20 without changing the five-panel carcass assembly", () => {
  const f = fixture(), before = fingerprint(f.source), groups = manufacturingNavigationGroups(f.source);
  assert.deepEqual(groups.map(g => [g.id, g.quantity]), [["drawer-fronts", 4], ["carcass", 4], ["back", 1], ["drawer-boxes", 20]]);
  const ids = groups.flatMap(g => g.componentIds); assert.equal(new Set(ids).size, 29); assert.deepEqual(ids.sort(), f.properties.panels.map(p => p.componentId).sort());
  assert.equal(f.source.assemblies.find(a => a.id === "chest/carcass")!.componentIds.filter(id => f.source.components.find(c => c.id === id)?.kind === "panel").length, 5); assert.equal(fingerprint(f.source), before);
  // The version-1 import boundary remains exactly the previously implemented contract.
  assert.equal(manufacturingComponentGroups(f.source).find(g => g.id === "carcass")!.quantity, 5);
});
for (const count of [1, 2, 4, 6, 12]) for (const width of [760, 900, 1100]) test(`${width}/${count}: navigation and role counts derive from exact registered occurrences`, () => {
  const f = fixture(count, width), groups = manufacturingNavigationGroups(f.source);
  assert.deepEqual(groups.map(g => g.quantity), [count, 4, 1, 5 * count]); assert.deepEqual(groups.find(g => g.id === "drawer-boxes")!.roles.map(r => r.quantity), [2 * count, 2 * count, count]);
  assert.deepEqual(groups.find(g => g.id === "carcass")!.roles.map(r => r.quantity), [2, 2]); assert.equal(new Set(groups.flatMap(g => g.roles.flatMap(r => r.componentIds))).size, 5 + count * 6);
});
test("role classification is independent of translated display names, array order and equal blank sizes", () => {
  const f = fixture(), expected = manufacturingNavigationGroups(f.source); const changed = structuredClone(f.source); changed.components.reverse(); changed.assemblies.reverse(); changed.components.forEach(p => p.name = "Arbitrary repeated label"); changed.assemblies.forEach(a => a.name = "Unrelated name");
  assert.deepEqual(manufacturingNavigationGroups(changed), expected);
  assert.equal(manufacturingPanelRole(f.source, "chest/drawer-1/front").id, "drawer-fronts"); assert.equal(manufacturingPanelRole(f.source, "chest/drawer-1/box-front").id, "box-ends");
});
for (const referenceId of ["chest/carcass/left", "chest/carcass/top", "chest/carcass/back", "chest/drawer-1/left", "chest/drawer-1/box-front", "chest/drawer-1/bottom"]) test(`${referenceId}: Basic role application preserves all other occurrences and fields`, () => {
  const f = fixture(), role = manufacturingPanelRole(f.source, referenceId), before = structuredClone(f.properties);
  const next = commit(f, f.properties, referenceId, role.componentIds, ["grain", "edge:v-min"], d => { d.grain = "transverse"; d.edges["v-min"].kind = "none"; });
  for (const p of next.panels) { const original = before.panels.find(r => r.componentId === p.componentId)!; if (!role.componentIds.includes(p.componentId)) assert.deepEqual(p, original); else { assert.equal(p.grain.status, "provisional"); assert.deepEqual(p.material, original.material); assert.deepEqual(p.faces, original.faces); assert.deepEqual(p.grainMatching, original.grainMatching); assert.deepEqual(p.binding, original.binding); assert.equal(p.edges.filter(e => e.treatment.status !== "unassigned").length, 1); } }
  assert.equal(resolvePanelManufacturing(f.source, next).variants.length, 29); assert.deepEqual(f.properties, before); assert.equal(next.manufacturingReady, false);
});
for (const [referenceId, targetId] of [["chest/carcass/top", "chest/carcass/left"], ["chest/carcass/top", "chest/carcass/back"], ["chest/drawer-1/left", "chest/drawer-1/box-front"], ["chest/drawer-1/left", "chest/drawer-1/bottom"], ["chest/drawer-1/front", "chest/drawer-1/box-front"]]) test(`Basic refuses structural role crossing ${referenceId} → ${targetId}`, () => { const f = fixture(); assert.throws(() => assertGuidedRoleScope(f.source, referenceId, [referenceId, targetId]), /outside/); });
for (const id of ["chest/carcass/top", "chest/carcass/left", "chest/carcass/back", "chest/drawer-1/bottom", "chest/drawer-1/left", "chest/drawer-1/box-front"]) for (const face of ["a", "b"] as const) for (const rotation of [0, 90, 180, 270] as const) test(`${id}/${face}/${rotation}: displayed sides resolve actual physical edge identity`, () => {
  const f = fixture(), panel = f.source.components.find(p => p.id === id)!, record = f.properties.panels.find(p => p.componentId === id)!; assert(panel.kind === "panel");
  const topology = createPanelTopology(panel, record.orientation), view = panelFaceView(topology, face, rotation), edges = Object.values(view.sides);
  assert.deepEqual(edges.map(e => e.id).sort(), record.edges.map(e => e.edgeId).sort()); assert.equal(new Set(edges.map(e => e.key)).size, 4);
  for (const [side, edge] of Object.entries(view.sides)) { const x = edge.outwardNormal.x * view.right.x + edge.outwardNormal.y * view.right.y + edge.outwardNormal.z * view.right.z, y = edge.outwardNormal.x * view.up.x + edge.outwardNormal.y * view.up.y + edge.outwardNormal.z * view.up.z; assert.equal(side, x ? x > 0 ? "right" : "left" : y > 0 ? "top" : "bottom"); }
  const next = commit(f, f.properties, id, [id], [`edge:${view.sides.left.key}`], d => { d.edges[view.sides.left.key].kind = "none"; });
  assert.equal(next.panels.find(p => p.componentId === id)!.edges.find(e => e.edgeId === view.sides.left.id)!.treatment.status, "provisional"); assert.equal(record.grain.status, "unassigned");
});
test("legacy broad carcass and drawer-box recovery scopes round-trip without narrowing or implicit Apply", () => {
  const f = fixture(), c = content(f); const ids = ["chest/carcass/back", "chest/drawer-1/bottom"];
  c.recovery = { schemaVersion: 1, projectId: c.identity.id, engineeringRevision: f.source.specificationRevision, appliedFingerprint: fingerprint(f.properties), panels: ids.map(componentId => { const record = f.properties.panels.find(p => p.componentId === componentId)!; const draft = panelPropertyDraft(record); draft.grain = "longitudinal"; return { componentId, baseRecordFingerprint: fingerprint(record), draft, selectedEdge: "u-max", advancedScope: [componentId], guided: { fields: ["grain"], scope: manufacturingComponentGroups(f.source).find(g => g.componentIds.includes(componentId))!.componentIds, question: "grain" } }; }) };
  const file = createProjectFile(c, 1), restored = parseProjectFile(serializeProjectFile(file)).file; assert.equal(file.schemaVersion, 1); assert.deepEqual(restored.recovery, c.recovery); assert.deepEqual(restored.manufacturing.properties, f.properties);
  for (const p of restored.recovery!.panels) assert.throws(() => assertGuidedRoleScope(f.source, p.componentId, p.guided.scope), /outside/);
});
test("multi-role exact products and drawing preferences survive a complete project file round trip", () => {
  const f = fixture(), c = content(f); const roleIds = ["chest/drawer-1/front", "chest/carcass/top", "chest/carcass/back", "chest/drawer-1/left", "chest/drawer-1/box-front", "chest/drawer-1/bottom"];
  for (const id of roleIds) {
    const panel = f.source.components.find(p => p.id === id)!; assert(panel.kind === "panel"); const role = manufacturingPanelRole(f.source, id);
    const entry = { id: `SYNTHETIC-${role.id}`, name: `SYNTHETIC ${role.id}`, kind: "material" as const, owner: { kind: "company" as const, id: "SYNTHETIC-workshop" }, version: 1, syntheticExample: true, specification: { status: "provisional" as const, reason: "SYNTHETIC only", value: { kind: "material" as const, stockMaterialId: panel.materialId, nominalThicknessMm: panel.thickness, manufacturerCodes: [{ manufacturerId: "SYNTHETIC-maker", code: role.id }], supplierCodes: [], product: { schemaVersion: 1 as const, sku: role.id, manufacturer: "SYNTHETIC maker" } } } };
    c.manufacturing.catalogue.entries.push(entry);
    const proposal = { referenceId: id, componentIds: role.componentIds, fields: ["material"] as PanelProposalField[], draft: stageCataloguePreset(panelPropertyDraft(c.manufacturing.properties.panels.find(p => p.componentId === id)!), catalogueReference(empty.id, entry), { kind: "material" as const }) };
    assertGuidedRoleScope(f.source, id, role.componentIds); const review = reviewPanelFields(c.manufacturing.properties, f.source, proposal, c.manufacturing.catalogue, true); c.manufacturing.properties = applyReviewedPanelFields(c.manufacturing.properties, f.source, proposal, c.manufacturing.catalogue, review, true, true);
  }
  c.manufacturing.drawing.profile.sheet.projectionConvention = "first-angle"; c.manufacturing.panelViews["chest/carcass/top"] = { face: "b", rotation: 90 };
  const file = createProjectFile(c, 3), restored = parseProjectFile(serializeProjectFile(file)); assert.deepEqual(restored.file, file); assert.equal(file.cataloguePins.length, 6); assert.deepEqual(restored.result.bom, f.source.bom);
  const input = { properties: c.manufacturing.properties, requestedPanelIds: roleIds, syntheticExample: true, panelViews: c.manufacturing.panelViews };
  const a = generateDrawingDocument(f.source, c.manufacturing.drawing.profile, undefined, input).document!, b = generateDrawingDocument(restored.result, restored.file.manufacturing.drawing.profile, undefined, { ...input, properties: restored.file.manufacturing.properties }).document!;
  assert.equal(b.reconciliation.panelQuantity, 29); assert.equal(b.componentDimensionCoverage.displayedDimensionIds.length, 87); assert.equal(b.functionalDimensionCoverage.displayedRequestIds.length, 26); assert(b.hardware.allowances.every(r => r.purchasingQuantity === 0)); assert.equal(b.manufacturingReady, false);
  a.sheets.forEach((sheet, i) => assert.deepEqual(plotSheet(b, b.sheets[i]), plotSheet(a, sheet)));
});
