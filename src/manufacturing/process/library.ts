/** Process definitions live in the existing project/company catalogue namespace.
 * Immutable snapshots reuse 5A rules and 5B definition pins. No trusted approvals. */
import { catalogueReferenceIssues } from "../catalogue";
import type { CatalogueReference, ManufacturingCatalogue } from "../catalogue";
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { EDGE_KEYS, FACE_KEYS } from "../topology";
import type { EdgeKey } from "../types";
import type { DimensionRule, ManufacturingProcessProfile, Requirement, RuleSource } from "../dimensions/contracts";
import { dimensionProfileFingerprint, dimensionRuleFingerprint, MFC_SEQUENCE } from "../dimensions/engine";

export const known = <T>(value: T): Requirement<T> => ({ state: "known", value });
export const missing = <T>(reason = "Not supplied"): Requirement<T> => ({ state: "missing", reason });
export interface ProcessProfileEntry {
  schemaVersion: 1; name: string; description: string;
  material: CatalogueReference; rawStockThicknessMm: Requirement<number>;
  profile: ManufacturingProcessProfile;
}
export interface ProcessProfileReference { catalogueId: string; fingerprint: string; entry: ProcessProfileEntry }
export interface ProcessEdgeDefinition {
  treatment: "none" | "edge-band"; product: CatalogueReference | null;
  buildUp: Requirement<number>; preparation: Requirement<number>;
  buildRange?: { min: number; max: number }; preparationRange?: { min: number; max: number };
}
export interface ProcessProfileDraft {
  id: string; version: number; name: string; description: string;
  owner: ManufacturingProcessProfile["owner"]; material: CatalogueReference;
  materialSystemId: string; rawStockThicknessMm: Requirement<number>;
  source: RuleSource; evidence: NonNullable<ManufacturingProcessProfile["evidence"]>;
  edges: Record<EdgeKey, ProcessEdgeDefinition>; unchangedFaces: boolean;
}
export function buildProcessProfile(d: ProcessProfileDraft): ProcessProfileEntry {
  if (catalogueReferenceIssues(d.material, "material").length) throw new Error("Select an exact material library version first.");
  const spec = d.material.entry.specification;
  if (spec.status === "unassigned" || spec.value.kind !== "material") throw new Error("Material definition required.");
  const applicability = { materialSystemId: d.materialSystemId, stockMaterialId: spec.value.stockMaterialId,
    materialPin: { id: d.material.entry.id, version: d.material.entry.version, fingerprint: d.material.fingerprint }, convention: "finished-envelope" as const };
  const approval = d.source.kind === "illustrative" ? { status: "illustrative" as const, reason: "Illustrative configuration only; no production approval." } : { status: "unreviewed" as const, reason: "Locally configured; no trusted approval resolver." };
  const make = (effect: "preparation" | "build-up" | "unchanged-face", key: string): DimensionRule => {
    const edge = d.edges[key as EdgeKey], prep = effect === "preparation", face = effect === "unchanged-face";
    const range = face ? { min: 0, max: 0 } : prep ? edge.preparationRange : edge.buildRange;
    const rule: DimensionRule = { pin: { id: `${d.id}/${effect}/${key}`, version: d.version, fingerprint: "pending" },
      applicability, source: structuredClone(d.source), approval, units: "mm",
      operation: face ? "surface-finishing" : prep ? "pre-milling" : "edge-application",
      effectKey: `${effect}:${key}`, from: prep ? "initial-cutting-blank" : "prepared-substrate", to: prep ? "prepared-substrate" : "required-finished",
      target: face ? { kind: "face", face: key as "a" | "b" } : { kind: "edge", edge: key as EdgeKey },
      parameters: [{ name: face ? "face-build-up-mm" : prep ? "preparation-removal-mm" : "effective-build-up-mm",
        value: face ? d.unchangedFaces ? known(0) : missing("Explicit unchanged pre-faced surfaces declaration required") : structuredClone(prep ? edge.preparation : edge.buildUp), units: "mm", ...(range ? { supportedRangeMm: structuredClone(range) } : {}) }],
      semantics: prep ? "material-removal-allowance" : "outside-effective-build-up",
      ...(!face ? { supportedEdge: { treatment: edge.treatment, product: structuredClone(edge.product) } } : {}) };
    rule.pin.fingerprint = dimensionRuleFingerprint(rule); return rule;
  };
  const profile: ManufacturingProcessProfile = { pin: { id: d.id, version: d.version, fingerprint: "pending" }, owner: structuredClone(d.owner), applicability,
    source: structuredClone(d.source), approval, evidence: structuredClone(d.evidence),
    rules: [...EDGE_KEYS.map(e => make("preparation", e)), ...EDGE_KEYS.map(e => make("build-up", e)), ...FACE_KEYS.map(f => make("unchanged-face", f))], incompatibleRuleIds: [],
    supportedFamily: { id: "rectangular-prefaced-mfc-1", sequence: MFC_SEQUENCE, thickness: "unchanged" } };
  profile.pin.fingerprint = dimensionProfileFingerprint(profile);
  return { schemaVersion: 1, name: d.name, description: d.description, material: structuredClone(d.material), rawStockThicknessMm: structuredClone(d.rawStockThicknessMm), profile };
}
export function processProfileDraft(e: ProcessProfileEntry): ProcessProfileDraft {
  const p = e.profile;
  const parameter = (effect: string, key: string) => p.rules.find(r => r.effectKey === `${effect}:${key}`)!.parameters[0];
  return { id: p.pin.id, version: p.pin.version, name: e.name, description: e.description, owner: p.owner, material: e.material,
    materialSystemId: p.applicability.materialSystemId, rawStockThicknessMm: e.rawStockThicknessMm, source: p.source, evidence: p.evidence ?? [],
    unchangedFaces: FACE_KEYS.every(f => parameter("unchanged-face", f).value.state === "known"),
    edges: Object.fromEntries(EDGE_KEYS.map(edge => {
      const b = parameter("build-up", edge), r = parameter("preparation", edge), s = p.rules.find(r => r.effectKey === `build-up:${edge}`)!.supportedEdge!;
      return [edge, { treatment: s.treatment, product: s.product, buildUp: b.value, preparation: r.value,
        ...(b.supportedRangeMm ? { buildRange: b.supportedRangeMm } : {}), ...(r.supportedRangeMm ? { preparationRange: r.supportedRangeMm } : {}) }];
    })) as ProcessProfileDraft["edges"] };
}
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, blank = false) => typeof v === "string" && v.length <= 1000 && (blank || !!v.trim()) && !/[\x00-\x1f\x7f]/.test(v);
const sources = ["manufacturer-product-property", "company-process-setting", "project-override", "illustrative", "unverified-user-input", "manufacturer-supplied-evidence"];
const sourceValid = (s: unknown) => object(s) && Object.keys(s).sort().join() === "kind,reference,revision" && sources.includes(String(s.kind)) && text(s.reference) && text(s.revision);
export function validateProcessProfileEntry(value: unknown): string[] {
  try {
    fingerprint(value);
    const e = value as ProcessProfileEntry, p = e.profile;
    const fact = (v: Requirement<number>, positive = false) => v && (v.state === "known" ? Object.keys(v).sort().join() === "state,value" && Number.isFinite(v.value) && (positive ? v.value > 0 : v.value >= 0) : ["missing", "unresolved"].includes(v.state) && Object.keys(v).sort().join() === "reason,state" && text(v.reason));
    if (e.schemaVersion !== 1 || !text(e.name) || !text(e.description, true) || catalogueReferenceIssues(e.material, "material").length || !fact(e.rawStockThicknessMm, true)
      || !text(p.pin.id) || !Number.isSafeInteger(p.pin.version) || p.pin.version < 1 || !["company", "project"].includes(p.owner.kind) || !text(p.owner.id)
      || !text(p.applicability.materialSystemId) || !sourceValid(p.source) || !Array.isArray(p.evidence) || p.evidence.length > 50 || p.evidence.some(s => !sourceValid(s))
      || !Array.isArray(p.rules) || p.rules.length !== 10) throw new Error();
    for (const r of p.rules) {
      if (r.parameters.length !== 1 || !fact(r.parameters[0].value)) throw new Error();
      const range = r.parameters[0].supportedRangeMm;
      if (range && (Object.keys(range).sort().join() !== "max,min" || !Number.isFinite(range.min) || !Number.isFinite(range.max) || range.min < 0 || range.max < range.min || r.parameters[0].value.state === "known" && (r.parameters[0].value.value < range.min || r.parameters[0].value.value > range.max))) throw new Error();
      if (r.target.kind === "edge") {
        const s = r.supportedEdge;
        if (!s || s.treatment === "none" && s.product !== null || s.treatment === "edge-band" && (!s.product || catalogueReferenceIssues(s.product, "edge-treatment").length || s.product.entry.specification.status === "unassigned" || s.product.entry.specification.value.kind !== "edge-treatment" || s.product.entry.specification.value.treatmentKind !== "edge-band") || !["none", "edge-band"].includes(s.treatment)) throw new Error();
        if (r.effectKey.startsWith("build-up:") && s.treatment === "none" && r.parameters[0].value.state === "known" && r.parameters[0].value.value !== 0) throw new Error();
      }
    }
    // Rebuild the sole supported declarative family. Exact comparison rejects extra
    // operations/fields, fabricated assertions, altered pins and asymmetric face claims.
    if (fingerprint(buildProcessProfile(processProfileDraft(e))) !== fingerprint(e)) throw new Error();
    return [];
  } catch { return ["Invalid process profile, unsupported operation, stale pin or fabricated approval claim. Save an unreviewed supported draft as a new version."]; }
}
export const processProfileFingerprint = (e: ProcessProfileEntry) => fingerprint({ policy: "catalogue-process-profile-1", entry: e });
export function processProfileReference(catalogueId: string, entry: ProcessProfileEntry): ProcessProfileReference {
  if (!text(catalogueId) || validateProcessProfileEntry(entry).length) throw new Error(validateProcessProfileEntry(entry).join(" ") || "Invalid catalogue namespace.");
  return { catalogueId, fingerprint: processProfileFingerprint(entry), entry: structuredClone(entry) };
}
export function validProcessReference(r: ProcessProfileReference): boolean {
  return !!r && Object.keys(r).sort().join() === "catalogueId,entry,fingerprint" && text(r.catalogueId) && !validateProcessProfileEntry(r.entry).length && r.fingerprint === processProfileFingerprint(r.entry);
}
export const processProfileKey = (e: ProcessProfileEntry) => fingerprint([e.profile.owner, e.profile.pin.id, e.profile.pin.version]);
export function mergeProcessProfiles(current: ProcessProfileEntry[], incoming: ProcessProfileEntry[]): ProcessProfileEntry[] {
  const entries = new Map<string, ProcessProfileEntry>();
  for (const e of [...current, ...incoming]) {
    if (validateProcessProfileEntry(e).length) throw new Error(validateProcessProfileEntry(e).join(" "));
    const key = processProfileKey(e), old = entries.get(key);
    if (old && processProfileFingerprint(old) !== processProfileFingerprint(e)) throw new Error("An immutable process version has conflicting content. Create a new version.");
    entries.set(key, structuredClone(e));
  }
  if (entries.size > 100) throw new Error("Process library supports up to 100 immutable versions.");
  return [...entries.values()];
}
export function appendProcessProfile(catalogue: ManufacturingCatalogue, entry: ProcessProfileEntry): ManufacturingCatalogue {
  const prior = (catalogue.processProfiles ?? []).filter(e => e.profile.pin.id === entry.profile.pin.id && fingerprint(e.profile.owner) === fingerprint(entry.profile.owner));
  if (prior.some(e => e.profile.pin.version >= entry.profile.pin.version)) throw new Error("Save a higher version; existing process versions are immutable.");
  return { ...catalogue, processProfiles: mergeProcessProfiles(catalogue.processProfiles ?? [], [entry]) };
}
