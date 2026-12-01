import { createDemoChestSpecification, generateFurniture } from "../furniture";
import type { FurnitureSpecification, FurnitureResult } from "../furniture";
import { ENGINE_REVISION } from "../furniture/revision";
import { manufacturingFingerprint as fingerprint, assertPanelManufacturingDocument, collectCatalogueReferences, catalogueReferenceIssues, catalogueSnapshotFingerprint, parseManufacturingCatalogue, PANEL_PROPOSAL_FIELDS, EDGE_KEYS, FACE_KEYS, hasSyntheticCatalogue, createPanelManufacturingDocument, manufacturingComponentGroups, validatePanelManufacturingDocument } from "../manufacturing";
import type { PanelManufacturingDocument, ManufacturingCatalogue, CatalogueReference, PanelPropertyDraft, PanelProposalField, EdgeKey, FaceKey, PanelViewRotation } from "../manufacturing";
import { parseDrawingProfile } from "../drawings/profiles";
import type { DrawingProfile } from "../drawings/types";
import { parseCustomerPreferences } from "../drawings/customer/preferences";
import type { CustomerDrawingPreferencesV1 } from "../drawings/customer/types";
import type { ProcessConfiguration } from "../manufacturing/process/assignments";
import { parseProcessConfiguration } from "../manufacturing/process/assignments";
import { processProfileKey, processProfileFingerprint } from "../manufacturing/process/library";

export const PROJECT_SCHEMA_VERSION = 1;
export const MAX_PROJECT_BYTES = 16 * 1024 * 1024;
export interface GuidedRecovery { fields: PanelProposalField[]; scope: string[]; question: "material" | "face" | "grain" | "edge" | "finish" }
export interface PanelDraftRecovery {
  componentId: string; baseRecordFingerprint: string; draft: PanelPropertyDraft;
  selectedEdge: EdgeKey; advancedScope: string[]; guided: GuidedRecovery;
}
export interface AppliedSession { properties: PanelManufacturingDocument; syntheticExample: boolean }
/** Explicit optional v1 extension. Absent settings preserve old project shape. */
export interface DrawingProjectSettings { profile: DrawingProfile; baseProfileId: string; customer?: CustomerDrawingPreferencesV1 }
export interface ManufacturingSessionSnapshot extends AppliedSession {
  /** Optional strict v1 extension. Legacy absence leaves process unresolved. */
  process?: ProcessConfiguration;
  beforeExample: AppliedSession | null;
  catalogue: ManufacturingCatalogue;
  panelViews: Record<string, { face: FaceKey; rotation: PanelViewRotation }>;
  drawing: DrawingProjectSettings;
  mode: "basic" | "advanced";
  area: "panels" | "schedule" | "drawings";
  drafts: PanelDraftRecovery[];
}
export interface ProjectContent {
  identity: { id: string; name: string };
  specification: FurnitureSpecification;
  manufacturing: Omit<ManufacturingSessionSnapshot, "drafts">;
  presentation: { workspace: "design" | "manufacturing"; selectedIds: string[]; activeId: string | null };
  recovery: { schemaVersion: 1; projectId: string; engineeringRevision: string; appliedFingerprint: string; panels: PanelDraftRecovery[] } | null;
}
export interface DraftelmProjectFile extends ProjectContent {
  format: "DRAFTELM"; schemaVersion: 1;
  provenance: { application: "DRAFTELM"; engineRevision: string; savedAt: string; savedRevision: number; engineeringRevision: string };
  cataloguePins: CatalogueReference[];
}
/** On-disk bindings omit geometry/BOM snapshots; these are rebuilt and checked by the domain validator. */
export type PortablePanelRecord = Omit<PanelManufacturingDocument["panels"][number], "binding"> & { binding: { engineeringRevision: string } };
export type PortableManufacturingDocument = Omit<PanelManufacturingDocument, "binding" | "panels"> & { binding: Omit<PanelManufacturingDocument["binding"], "sourceSnapshot">; panels: PortablePanelRecord[] };
export type PortableAppliedSession = Omit<AppliedSession, "properties"> & { properties: PortableManufacturingDocument };
export type PortableDraftelmProjectFile = Omit<DraftelmProjectFile, "manufacturing"> & { manufacturing: Omit<DraftelmProjectFile["manufacturing"], "properties" | "beforeExample"> & { properties: PortableManufacturingDocument; beforeExample: PortableAppliedSession | null } };
function portablePanel(p: PanelManufacturingDocument["panels"][number]): PortablePanelRecord { return { ...p, binding: { engineeringRevision: p.binding.engineeringRevision } }; }
function portableDocument(d: PanelManufacturingDocument): PortableManufacturingDocument { return { ...d, binding: { engineeringRevision: d.binding.engineeringRevision, resolverVersion: d.binding.resolverVersion }, panels: d.panels.map(portablePanel) }; }
/** Save validates live bindings first; regenerable snapshots never become file authority. */
export function serializeProjectFile(file: DraftelmProjectFile, pretty = false): string {
  const result = generateFurniture(file.specification);
  assertPanelManufacturingDocument(file.manufacturing.properties, result);
  if (file.manufacturing.beforeExample) assertPanelManufacturingDocument(file.manufacturing.beforeExample.properties, result);
  const properties = portableDocument(file.manufacturing.properties);
  const recovery = file.recovery ? { ...file.recovery, appliedFingerprint: file.recovery.appliedFingerprint === fingerprint(file.manufacturing.properties) ? fingerprint(properties) : file.recovery.appliedFingerprint, panels: file.recovery.panels.map(p => { const record = file.manufacturing.properties.panels.find(r => r.componentId === p.componentId); return { ...p, baseRecordFingerprint: record && p.baseRecordFingerprint === fingerprint(record) ? fingerprint(portablePanel(record)) : p.baseRecordFingerprint }; }) } : null;
  const portable: PortableDraftelmProjectFile = { ...file, recovery, manufacturing: { ...file.manufacturing, properties, beforeExample: file.manufacturing.beforeExample ? { ...file.manufacturing.beforeExample, properties: portableDocument(file.manufacturing.beforeExample.properties) } : null } };
  const raw = JSON.stringify(portable, null, pretty ? 2 : undefined);
  if (new TextEncoder().encode(raw).length > MAX_PROJECT_BYTES) fail("Project file exceeds 16 MiB. Current work is unchanged.");
  return raw;
}
function hydrateDocument(value: unknown, source: FurnitureResult): PanelManufacturingDocument {
  shape(value, ["schemaVersion", "binding", "panels", "manufacturingReady"]); shape(value.binding, ["engineeringRevision", "resolverVersion"]); list(value.panels, "Panel occurrences", 389);
  const defaults = createPanelManufacturingDocument(source);
  const panels = value.panels.map(p => { if (!object(p)) fail("Invalid physical panel record."); shape(p.binding, ["engineeringRevision"]); const binding = defaults.panels.find(r => r.componentId === p.componentId)?.binding;
    return { ...p, binding: { ...p.binding, ...(binding ? { panelSnapshot: binding.panelSnapshot, orientationSnapshot: fingerprint(p.orientation) } : {}) } };
  });
  return { ...value, binding: { ...value.binding, sourceSnapshot: defaults.binding.sourceSnapshot }, panels } as unknown as PanelManufacturingDocument;
}
export interface ProjectCandidate { file: DraftelmProjectFile; result: FurnitureResult; warnings: string[] }
export const projectContentFingerprint = (file: ProjectContent) => fingerprint({ identity: file.identity, specification: file.specification, manufacturing: file.manufacturing, presentation: file.presentation, recovery: file.recovery });
export function projectFilename(name: string): string { return `${name.normalize("NFKD").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "DRAFTELM-project"}.draftelm.json`; }
function fail(message: string): never { throw new Error(message); }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
function shape(v: unknown, required: string[], optional: string[] = [], path = "Project"): asserts v is Record<string, unknown> {
  if (!object(v) || required.some(k => !Object.prototype.hasOwnProperty.call(v, k)) || Object.keys(v).some(k => ![...required, ...optional].includes(k))) fail(`${path} has missing or unsupported fields. Nothing was opened.`);
}
function text(v: unknown, path: string, max = 4096, blank = false): asserts v is string {
  if (typeof v !== "string" || v.length > max || !blank && !v.trim() || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)) fail(`${path} must be valid text.`);
}
function choice(v: unknown, values: readonly unknown[], path: string) { if (!values.includes(v)) fail(`${path} is unsupported.`); }
function list(v: unknown, path: string, max = 5000): asserts v is unknown[] { if (!Array.isArray(v) || v.length > max) fail(`${path} must be a bounded list.`); }
function ids(v: unknown, allowed: string[], path: string) { list(v, path); if (new Set(v).size !== v.length || v.some(id => typeof id !== "string" || !allowed.includes(id))) fail(`${path} contains missing or duplicate physical panel identities.`); }
/** Resource and prototype limits are checked before domain engines run. */
function boundedJSON(value: unknown) {
  let count = 0;
  function visit(v: unknown, depth: number) {
    if (++count > 200000 || depth > 40) fail("Project nesting or record count exceeds the supported limit.");
    if (typeof v === "number" && !Number.isFinite(v)) fail("Project contains a non-finite number.");
    if (Array.isArray(v)) { list(v, "Project array"); v.forEach(x => visit(x, depth + 1)); }
    else if (object(v)) { for (const [key, child] of Object.entries(v)) { if (["__proto__", "prototype", "constructor"].includes(key)) fail("Project contains an unsafe object key."); visit(child, depth + 1); } }
  }
  visit(value, 0);
}
/** Exact supported specification shape, then existing engine constraints. No default filling. */
function validateSpecification(value: unknown): asserts value is FurnitureSpecification {
  function check(v: unknown, template: unknown, path: string) {
    if (Array.isArray(template)) { list(v, path, 200); v.forEach(x => check(x, template[0], path)); }
    else if (object(template)) { shape(v, Object.keys(template), [], path); for (const k of Object.keys(template)) check(v[k], template[k], `${path}.${k}`); }
    else if (typeof template === "number") { if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1e6) fail(`${path} must be a finite number between 0 and 1000000.`); }
    else text(v, path);
  }
  shape(value, Object.keys(createDemoChestSpecification()));
  const { verification, ...parameters } = value;
  const { verification: templateVerification, ...template } = createDemoChestSpecification();
  check(parameters, template, "Furniture specification");
  shape(verification, Object.keys(templateVerification), [], "Engineering verification");
  for (const record of Object.values(verification)) {
    shape(record, ["status", "description"], ["evidence", "specificationRevision"], "Engineering verification");
    choice(record.status, ["assumption", "verified"], "Verification status"); text(record.description, "Verification description");
    if (record.evidence !== undefined) text(record.evidence, "Verification evidence");
    if (record.specificationRevision !== undefined) text(record.specificationRevision, "Verification revision", 100000);
  }
}
function validateDraft(d: unknown) {
  shape(d, ["materialDescription", "materialCodes", "grain", "grainSense", "faces", "edges"], ["library", "matching", "matchingEdited"], "Panel draft");
  text(d.materialDescription, "Draft material", 4096, true); text(d.materialCodes, "Draft codes", 4096, true);
  choice(d.grain, ["", "longitudinal", "transverse", "non-directional"], "Draft grain"); choice(d.grainSense, ["either", "positive", "negative"], "Draft grain sense");
  shape(d.faces, [...FACE_KEYS]); shape(d.edges, [...EDGE_KEYS]);
  for (const f of Object.values(d.faces)) { shape(f, ["role", "goodFace", "finish", "finishId"]); choice(f.role, ["", "decorative", "decorative-hidden", "reverse", "reverse-visible", "visible", "ordinary"], "Draft face role"); choice(f.finish, ["", "none", "specified"], "Draft finish"); text(f.goodFace, "Draft face requirement", 4096, true); text(f.finishId, "Draft finish reference", 4096, true); }
  for (const e of Object.values(d.edges)) { shape(e, ["kind", "specificationId", "thickness", "material", "appearance", "process"]); choice(e.kind, ["", "none", "edge-band", "lipping", "other"], "Draft edge treatment"); for (const k of ["specificationId", "thickness", "material", "appearance", "process"]) text(e[k], `Draft edge ${k}`, 4096, true); }
  if (d.matching !== undefined) { shape(d.matching, ["mode", "groupId", "face", "sequence", "originU", "originV", "rotation"]); choice(d.matching.mode, ["", "independent", "specified"], "Draft matching mode"); choice(d.matching.face, FACE_KEYS, "Draft matching face"); choice(d.matching.rotation, ["", "0", "90", "180", "270"], "Draft matching rotation"); for (const k of ["groupId", "sequence", "originU", "originV"]) text(d.matching[k], `Draft matching ${k}`, 4096, true); }
  if (d.matchingEdited !== undefined) choice(d.matchingEdited, [true, false], "Draft matching edit flag");
  if (d.library !== undefined) {
    shape(d.library, ["faces", "edges"], ["material"]); shape(d.library.faces, [], [...FACE_KEYS]); shape(d.library.edges, [], [...EDGE_KEYS]);
    const ref = (v: unknown, kind: "material" | "finish" | "edge-treatment") => { if (v !== undefined && v !== null) { const issues = catalogueReferenceIssues(v, kind); if (issues.length) fail(`Draft ${issues.join(" ")}`); } };
    ref(d.library.material, "material"); Object.values(d.library.faces).forEach(v => ref(v, "finish")); Object.values(d.library.edges).forEach(v => ref(v, "edge-treatment"));
  }
}
function draftPins(panels: PanelDraftRecovery[]): CatalogueReference[] { return panels.flatMap(p => p.draft.library ? [p.draft.library.material, ...Object.values(p.draft.library.faces), ...Object.values(p.draft.library.edges)].filter((r): r is CatalogueReference => !!r) : []); }
function sessionPins(m: ProjectContent["manufacturing"], recovery: ProjectContent["recovery"]) {
  const profiles = [...m.catalogue.processProfiles ?? [], ...m.process?.assignments.map(a => a.profile.entry) ?? []];
  const processPins = profiles.flatMap(e => [e.material, ...e.profile.rules.flatMap(r => r.supportedEdge?.product ? [r.supportedEdge.product] : [])]);
  return [...collectCatalogueReferences(m.properties), ...(m.beforeExample ? collectCatalogueReferences(m.beforeExample.properties) : []), ...draftPins(recovery?.panels ?? []), ...processPins];
}
const pinKey = (ref: CatalogueReference) => fingerprint([ref.catalogueId, ref.entry.owner, ref.entry.id, ref.entry.version]);
export function createProjectFile(content: ProjectContent, savedRevision: number, savedAt = new Date().toISOString()): DraftelmProjectFile {
  const file: DraftelmProjectFile = { ...structuredClone(content), format: "DRAFTELM", schemaVersion: 1, provenance: { application: "DRAFTELM", engineRevision: ENGINE_REVISION, savedAt, savedRevision, engineeringRevision: content.manufacturing.properties.binding.engineeringRevision }, cataloguePins: [...new Map(sessionPins(content.manufacturing, content.recovery).map(ref => [pinKey(ref), ref])).values()] };
  return parseProjectFile(serializeProjectFile(file)).file;
}
/** Explicit migration dispatch. v1 is the first complete project format; partial browser keys are not projects. */
export function parseProjectFile(raw: string): ProjectCandidate {
  if (new TextEncoder().encode(raw).length > MAX_PROJECT_BYTES) fail("Project file exceeds 16 MiB. Current work is unchanged.");
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return fail("This file is not valid JSON. Choose a .draftelm.json project; current work is unchanged."); }
  boundedJSON(parsed);
  if (!object(parsed) || parsed.format !== "DRAFTELM") fail("This is not a complete DRAFTELM project file. Partial browser saves cannot recover a cabinet.");
  if (parsed.schemaVersion !== 1) fail(`Project schema ${String(parsed.schemaVersion)} is unsupported. This application opens version 1 only; no migration was attempted.`);
  shape(parsed, ["format", "schemaVersion", "identity", "specification", "manufacturing", "presentation", "recovery", "provenance", "cataloguePins"]);
  shape(parsed.identity, ["id", "name"]); text(parsed.identity.id, "Project identifier", 100); text(parsed.identity.name, "Project name", 120);
  shape(parsed.provenance, ["application", "engineRevision", "savedAt", "savedRevision", "engineeringRevision"]);
  const provenance = parsed.provenance;
  if (provenance.application !== "DRAFTELM" || provenance.engineRevision !== ENGINE_REVISION) fail("Project uses an incompatible engineering engine recipe. No dimensions or products were substituted.");
  if (!Number.isSafeInteger(provenance.savedRevision) || Number(provenance.savedRevision) < 1) fail("Saved project revision is invalid.");
  text(provenance.savedAt, "Saved time", 40); if (!/^\d{4}-\d\d-\d\dT/.test(provenance.savedAt) || !Number.isFinite(Date.parse(provenance.savedAt))) fail("Saved time is invalid.");
  validateSpecification(parsed.specification);
  const result = generateFurniture(parsed.specification);
  if (!result.geometryValid) fail(`Furniture configuration cannot be recovered: ${result.issues.filter(i => i.severity === "error").map(i => i.message).join(" ")}`);
  if (provenance.engineeringRevision !== result.specificationRevision) fail("Saved engineering revision differs from regenerated geometry. Source review is required.");
  shape(parsed.manufacturing, ["properties", "syntheticExample", "beforeExample", "catalogue", "panelViews", "drawing", "mode", "area"], ["process"]);
  const m = parsed.manufacturing;
  const validateSession = (s: Record<string, unknown>) => { choice(s.syntheticExample, [true, false], "Synthetic provenance"); assertPanelManufacturingDocument(s.properties, result); if (hasSyntheticCatalogue(s.properties) && !s.syntheticExample) fail("Synthetic catalogue provenance cannot be removed."); };
  const portableAppliedFingerprint = fingerprint(m.properties);
  m.properties = hydrateDocument(m.properties, result);
  validateSession(m);
  if (m.beforeExample !== null) { shape(m.beforeExample, ["properties", "syntheticExample"]); m.beforeExample.properties = hydrateDocument(m.beforeExample.properties, result); validateSession(m.beforeExample); }
  const catalogue = parseManufacturingCatalogue(JSON.stringify(m.catalogue));
  if (m.process !== undefined) {
    m.process = parseProcessConfiguration(m.process, result);
    const knownProcesses = new Map((catalogue.processProfiles ?? []).map(e => [processProfileKey(e), processProfileFingerprint(e)]));
    const pins = new Map<string, string>();
    for (const a of (m.process as ProcessConfiguration).assignments) {
      const key = `${a.profile.catalogueId}/${processProfileKey(a.profile.entry)}`, old = pins.get(key);
      if (old && old !== a.profile.fingerprint || a.profile.catalogueId === catalogue.id && knownProcesses.has(processProfileKey(a.profile.entry)) && knownProcesses.get(processProfileKey(a.profile.entry)) !== a.profile.fingerprint) fail("Conflicting immutable process pins. Nothing was opened.");
      pins.set(key, a.profile.fingerprint);
    }
  }
  choice(m.mode, ["basic", "advanced"], "Editor mode"); choice(m.area, ["panels", "schedule", "drawings"], "Manufacturing view");
  const panelIds = result.components.filter(p => p.kind === "panel").map(p => p.id);
  if (!object(m.panelViews)) fail("Panel drawing views must be an object.");
  for (const [id, v] of Object.entries(m.panelViews)) { if (!panelIds.includes(id)) fail(`Drawing view has missing physical panel identity ${id}.`); shape(v, ["face", "rotation"]); choice(v.face, FACE_KEYS, "Drawing face"); choice(v.rotation, [0, 90, 180, 270], "Drawing rotation"); }
  shape(m.drawing, ["profile", "baseProfileId"], ["customer"]); choice(m.drawing.baseProfileId, ["furniture-workshop", "engineering"], "Base drawing profile");
  if(m.drawing.customer!==undefined)m.drawing.customer=parseCustomerPreferences(m.drawing.customer);
  if (!object(m.drawing.profile) || m.drawing.profile.schemaVersion !== 3) fail("Project drawing profile must use supported schema 3.");
  const profile = parseDrawingProfile(m.drawing.profile); if (!profile.profile) fail(`Drawing settings: ${profile.issues.join(" ")}`);
  shape(parsed.presentation, ["workspace", "selectedIds", "activeId"]); choice(parsed.presentation.workspace, ["design", "manufacturing"], "Workspace"); ids(parsed.presentation.selectedIds, panelIds, "Selection");
  if (parsed.presentation.activeId !== null && !(parsed.presentation.selectedIds as string[]).includes(String(parsed.presentation.activeId))) fail("Active panel does not belong to the saved selection.");
  const recovery = parsed.recovery;
  if (recovery !== null) {
    shape(recovery, ["schemaVersion", "projectId", "engineeringRevision", "appliedFingerprint", "panels"]);
    if (recovery.schemaVersion !== 1 || recovery.projectId !== parsed.identity.id || recovery.engineeringRevision !== result.specificationRevision || recovery.appliedFingerprint !== portableAppliedFingerprint) fail("Draft recovery is stale or belongs to another project/applied specification. Nothing was opened.");
    list(recovery.panels, "Recovered drafts", panelIds.length); ids(recovery.panels.map(p => object(p) ? p.componentId : null), panelIds, "Recovered draft identities");
    for (const p of recovery.panels) {
      shape(p, ["componentId", "baseRecordFingerprint", "draft", "selectedEdge", "advancedScope", "guided"]);
      const record = (m.properties as PanelManufacturingDocument).panels.find(r => r.componentId === p.componentId)!;
      if (p.baseRecordFingerprint !== fingerprint(portablePanel(record))) fail(`Draft for ${String(p.componentId)} is stale. Applied state was not replaced.`);
      p.baseRecordFingerprint = fingerprint(record);
      validateDraft(p.draft); choice(p.selectedEdge, EDGE_KEYS, "Selected physical edge"); ids(p.advancedScope, panelIds, "Advanced draft scope");
      shape(p.guided, ["fields", "scope", "question"]); list(p.guided.fields, "Guided fields", PANEL_PROPOSAL_FIELDS.length);
      if (new Set(p.guided.fields).size !== p.guided.fields.length) fail("Duplicate guided draft fields."); p.guided.fields.forEach(f => choice(f, PANEL_PROPOSAL_FIELDS, "Guided field")); ids(p.guided.scope, panelIds, "Guided draft scope"); choice(p.guided.question, ["material", "face", "grain", "edge", "finish"], "Guided task");
      const draftMaterial = (p.draft as PanelPropertyDraft).library?.material?.entry.specification;
      const physical = result.components.find(c => c.id === p.componentId)!;
      if (draftMaterial && draftMaterial.status !== "unassigned" && draftMaterial.value.kind === "material" && physical.kind === "panel" && (draftMaterial.value.stockMaterialId !== physical.materialId || draftMaterial.value.nominalThicknessMm !== undefined && draftMaterial.value.nominalThicknessMm !== physical.thickness)) fail("Draft catalogue material is incompatible with the saved panel stock/thickness. Nothing was opened.");
      // Schema-v1 recovery retains original group scopes. Basic separately requires
      // role-scoped review; old broad carcass/box drafts must not be discarded.
      const group = manufacturingComponentGroups(result).find(g => g.componentIds.includes(String(p.componentId)))!;
      if ((p.guided.scope as string[]).some(id => !group.componentIds.includes(id))) fail("Guided draft scope crosses component groups.");
    }
    recovery.appliedFingerprint = fingerprint(m.properties);
  }
  list(parsed.cataloguePins, "Pinned catalogue records", 2000);
  const pins = parsed.cataloguePins as CatalogueReference[], known = new Map<string, string>();
  for (const ref of pins) {
    if (!object(ref) || !object(ref.entry)) fail("Invalid pinned catalogue record.");
    const issues = catalogueReferenceIssues(ref, ref.entry.kind); if (issues.length) fail(issues.join(" "));
    const key = pinKey(ref); if (known.has(key)) fail("Duplicate pinned catalogue version."); known.set(key, ref.fingerprint);
  }
  const file = parsed as unknown as DraftelmProjectFile;
  for (const ref of sessionPins(file.manufacturing, file.recovery)) if (known.get(pinKey(ref)) !== ref.fingerprint) fail(`Missing or conflicting pinned catalogue record: ${ref.entry.name} v${ref.entry.version}.`);
  for (const e of catalogue.entries) {
    const key = fingerprint([catalogue.id, e.owner, e.id, e.version]);
    if (known.has(key) && known.get(key) !== catalogueSnapshotFingerprint(e)) fail(`Catalogue version ${e.name} v${e.version} conflicts with an existing pin. A newer product cannot replace it.`);
  }
  const warnings = ["Preliminary project: manufacturing readiness remains false; unverified hardware is excluded from purchasing."];
  if (m.process !== undefined) warnings.push("Process assignments restore exact unverified profile/rule pins. Dimensions recompute from current geometry; no trusted approval is loaded. Unfinished process editor forms and Apply consent are session-only.");
  if (recovery !== null) warnings.push(`${(recovery.panels as unknown[]).length} uncommitted panel draft(s) will recover. Apply review and confirmation reset; no draft becomes applied.`);
  if (pins.some(r => catalogue.id === r.catalogueId && catalogue.entries.some(e => e.id === r.entry.id && fingerprint(e.owner) === fingerprint(r.entry.owner) && e.version > r.entry.version))) warnings.push("Newer catalogue versions are present. Existing exact older pins will be retained.");
  const validation = validatePanelManufacturingDocument(file.manufacturing.properties, result);
  warnings.push(`${validation.diagnostics.filter(d => d.severity === "warning").length} unresolved/provisional manufacturing diagnostics remain; loading grants no approval.`);
  return { file: structuredClone(file), result, warnings };
}
