import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../types";
import type { ProcessConfiguration } from "../process/assignments";
import { verifyAppliedManufacturingProjection } from "../dimensions/applied";
import type { AppliedManufacturingProjection } from "../dimensions/applied";
import { assemblePlanningCandidates } from "../dimensions/planning";
import { catalogueReferenceIssues } from "../catalogue";
import { manufacturingFingerprint as fingerprint, compareManufacturingText as compare, equalManufacturingData } from "../canonical";
import { dimensionReference, canonicalDimensionReference } from "../dimensions/references";
import { SOLVER_VERSION, PlanningInputError } from "./contracts";
import type { Diagnostic, PlanningConstraintReview, PlanningJob, PlanningSettings, PlanningStock } from "./contracts";
import { candidateDiagnostics, diagnostic, orientations, usable } from "./constraints";

export interface PlanningJobInputs {
  source: FurnitureResult; document: PanelManufacturingDocument; config: ProcessConfiguration;
  projectId: string; projection: AppliedManufacturingProjection;
  stocks: PlanningStock[]; settings: PlanningSettings; reviews: PlanningConstraintReview[];
  exclusions: { occurrenceId: string; reason: string }[];
}
const positive = (v: number) => Number.isFinite(v) && v > 0;
const nonnegative = (v: number) => Number.isFinite(v) && v >= 0;
const text = (v: unknown): v is string => typeof v === "string" && !!v.trim();
// Only internally captured, recursively frozen jobs enter this cache. Mutable or
// deserialized jobs always recompute; cached values never hide an input edit.
const frozenBindings = new WeakMap<PlanningJob, string>();
const jobInputs = new WeakMap<PlanningJob, Pick<PlanningJobInputs, "projection" | "projectId" | "stocks" | "settings" | "reviews" | "exclusions">>();
/** Detach/freeze an imported capture only after recomputing its consistency
 * binding. This conveys no live-source knowledge and no production authority. */
export function sealPlanningJob(job: PlanningJob): PlanningJob {
  if (job.binding !== jobBinding(job)) throw new Error("Invalid planning capture binding.");
  freeze(job);
  frozenBindings.set(job, job.binding);
  return job;
}
function freeze<T>(value: T, seen=new WeakSet<object>()): T {
  if (value && typeof value === "object" && !seen.has(value)) {
    seen.add(value);Object.values(value).forEach(child=>freeze(child,seen));Object.freeze(value);
  }
  return value;
}
function sourceValid(s: PlanningStock["provenance"]) { return s && text(s.reference) && text(s.revision) && ["manufacturer-product-property", "company-process-setting", "project-override", "illustrative", "unverified-user-input", "manufacturer-supplied-evidence"].includes(s.kind); }
const keysOnly = (value: object, allowed: string[]) => Object.keys(value).every(k => allowed.includes(k));
export function validateSettings(settings: PlanningSettings, stocks: PlanningStock[]): Diagnostic[] {
  const errors: Diagnostic[] = [], bad = (m: string) => errors.push(diagnostic("invalid-settings", null, m));
  if (!settings || !nonnegative(settings.kerf) || !settings.trim || ![settings.trim.left, settings.trim.right, settings.trim.top, settings.trim.bottom].every(nonnegative)) { bad("Explicit finite nonnegative kerf and four perimeter trims are required, including deliberate zero."); return errors; }
  if (settings.mode !== "recursive-guillotine" || settings.strategy !== "bounded-deterministic-best-fit" || settings.trimConvention !== "total-perimeter-exclusion-including-boundary-cut" || !["allow-reviewed-90", "zero-only"].includes(settings.rotation)) bad("Unsupported cutting mode, strategy, rotation policy or trim convention.");
  if (!keysOnly(settings, ["kerf", "trim", "trimConvention", "mode", "rotation", "strategy", "limits"]) || !keysOnly(settings.trim, ["left", "right", "top", "bottom"])) bad("Unsupported machine/settings fields; manufacturing tolerances and machine-specific constraints are not implemented.");
  const l = settings.limits;
  if (!l || ![l.maxWork, l.maxComponents, l.maxSheets, l.strategies].every(n => Number.isSafeInteger(n) && n > 0) || l.maxWork > 10000000 || l.maxComponents > 2000 || l.maxSheets > 2000 || l.strategies > 8) bad("Explicit positive integer work/component/sheet/strategy limits are required (caps: 10,000,000 / 2,000 / 2,000 / 8).");
  if (l && !keysOnly(l, ["maxWork", "maxComponents", "maxSheets", "strategies"])) bad("Unsupported work-limit fields.");
  const ids = new Set<string>();
  for (const s of stocks) {
    if (!keysOnly(s, ["identity", "material", "stockReference", "sheetU", "sheetV", "thickness", "grainAxis", "grainSense", "faces", "availability", "provenance", "verification"])) bad("Unsupported stock constraints require a separate solver implementation.");
    if (!s.identity || !text(s.identity.id) || !text(s.identity.fingerprint) || !Number.isSafeInteger(s.identity.version) || s.identity.version < 1 || ids.has(s.identity.id)) bad("Each stock identity/version/definition must be explicit and unique; mixed formats for one identity are unsupported.");
    ids.add(s.identity?.id);
    if (![s.sheetU, s.sheetV, s.thickness].every(positive) || !Number.isFinite(s.sheetU * s.sheetV) || !text(s.stockReference) || !sourceValid(s.provenance) || s.verification !== "unverified-planning-input" || !s.material || catalogueReferenceIssues(s.material, "material").length) bad("Stock dimensions, exact material pin, reference and unverified planning provenance are required.");
    if (!["u", "v", "non-directional"].includes(s.grainAxis) || !["positive", "negative", "either"].includes(s.grainSense)) bad("Explicit stock grain axis and sense are required.");
    if (!s.faces || ![s.faces.a, s.faces.b].every(f => f && [f.decorative, f.reverse, f.visibleInService].every(b => typeof b === "boolean") && Array.isArray(f.goodFaceRequirements) && f.goodFaceRequirements.every(r => text(r.requirementId) && text(r.description)))) bad("Explicit stock Face A/B properties are required.");
    if (!s.availability || (s.availability.mode !== "unrestricted-planning" && (s.availability.mode !== "finite" || !Number.isSafeInteger(s.availability.quantity) || s.availability.quantity < 0))) bad("Supply a finite nonnegative stock quantity or explicit unrestricted planning mode.");
    if ([s.sheetU, s.sheetV].every(positive)) {
      try {
        const r = usable(s, settings);
        if (!positive(r.width) || !positive(r.height)) bad("Perimeter exclusions leave nonpositive usable sheet dimensions.");
      } catch { bad("Perimeter exclusions overflow the supported finite coordinate range."); }
    }
  }
  try { fingerprint({ settings, stocks }); } catch { bad("Settings/stock must contain finite plain JSON data only."); }
  return errors;
}
/** Full inputs remain in the job; the compact reference is consistency metadata,
 * never authentication. Current-source checks compare the complete rebuilt job. */
export function jobBinding(job: Omit<PlanningJob, "binding"> | PlanningJob): string {
  const cached = frozenBindings.get(job as PlanningJob);
  if (cached) return cached;
  const { binding: _binding, assembly, included, ...rest } = job as PlanningJob; void _binding;
  const references = new Map<PlanningJob["assembly"]["candidates"][number], string>();
  const reference = (c: PlanningJob["assembly"]["candidates"][number]) => {
    let ref = references.get(c);
    if (!ref) { ref = canonicalDimensionReference(c); references.set(c, ref); }
    return ref;
  };
  return dimensionReference(fingerprint({ ...rest, assembly: { ...assembly, candidates: assembly.candidates.map(reference) }, included: included.map(c => ({ ...c, candidate: reference(c.candidate), review: { ...c.review, inputFingerprint: dimensionReference(c.review.inputFingerprint) } })) }));
}
export function createPlanningJob(inputs: PlanningJobInputs): PlanningJob {
  const { source, document, config, projectId, projection } = inputs;
  const errors = validateSettings(inputs.settings, inputs.stocks);
  if (errors.length) throw new PlanningInputError(errors);
  const physical = source.components.filter(c => c.kind === "panel");
  if (new Set(physical.map(c => c.id)).size !== physical.length || physical.some(c => c.quantity !== 1)) throw new PlanningInputError([diagnostic("duplicate-occurrence", null, "Each demanded physical occurrence must be unique with quantity one; aggregated quantities cannot replace exact identities.")]);
  let assembly;
  try { assembly = assemblePlanningCandidates(source, document, config, projectId, projection); }
  catch { throw new PlanningInputError([diagnostic("stale-source", null, "Current applied source/projection does not match. Recompute before planning.")]); }
  const stocks = structuredClone(inputs.stocks).sort((a, b) => compare(a.identity.id, b.identity.id));
  const job: PlanningJob = { kind: "planning-nesting-job", solverVersion: SOLVER_VERSION, appliedSourceIdentity: assembly.appliedSourceIdentity, assembly,
    demand: [], included: [], blocked: [], stocks, settings: structuredClone(inputs.settings), scope: "complete-project", binding: "", manufacturingReady: false };
  const entries = [...assembly.candidates.map(c => ({ id: c.exactOccurrenceIds[0], quantity: c.quantity })), ...assembly.excluded.map(e => ({ id: e.occurrenceId, quantity: e.quantity }))];
  const ids = entries.map(e => e.id);
  if (new Set(ids).size !== ids.length || entries.some(e => e.quantity !== 1) || entries.length !== assembly.demandedQuantity) throw new PlanningInputError([diagnostic("duplicate-occurrence", null, "Demand must enumerate each physical occurrence exactly once with quantity one; grouped quantity expansion is unsupported.")]);
  const reviews = new Map<string, PlanningConstraintReview>(), exclusions = new Map<string, string>();
  for (const r of inputs.reviews) {
    if (reviews.has(r.occurrenceId)) throw new PlanningInputError([diagnostic("duplicate-occurrence", r.occurrenceId, "Duplicate layout review.")]);
    if (!ids.includes(r.occurrenceId) || r.appliedSourceIdentity !== assembly.appliedSourceIdentity || assembly.candidates.find(c => c.exactOccurrenceIds[0] === r.occurrenceId)?.inputFingerprint !== r.inputFingerprint) throw new PlanningInputError([diagnostic("stale-source", r.occurrenceId, "Layout review is not bound to the current exact applied candidate.")]);
    if (!sourceValid(r.source) || !["a", "b"].includes(r.activeFace) || !Array.isArray(r.rotations) || !r.rotations.length || r.rotations.some(v => v !== 0 && v !== 90) || new Set(r.rotations).size !== r.rotations.length) throw new PlanningInputError([diagnostic("invalid-settings", r.occurrenceId, "Explicit supported orientation review and provenance are required.")]);
    reviews.set(r.occurrenceId, structuredClone(r));
  }
  for (const e of inputs.exclusions) {
    if (!ids.includes(e.occurrenceId) || exclusions.has(e.occurrenceId) || !text(e.reason)) throw new PlanningInputError([diagnostic("duplicate-occurrence", e.occurrenceId, "Exclusions require one current exact occurrence and a nonempty reason.")]);
    exclusions.set(e.occurrenceId, e.reason);
  }
  for (const { id } of entries.sort((a, b) => compare(a.id, b.id))) {
    const exclusion = exclusions.get(id);
    if (exclusion) { job.demand.push({ kind: "project-component-demand", occurrenceId: id, quantity: 1, disposition: "explicitly-excluded", exclusionReason: exclusion }); continue; }
    const c = assembly.candidates.find(c => c.exactOccurrenceIds[0] === id), review = reviews.get(id);
    let blocked: Diagnostic[] = [];
    if (!c) blocked = [diagnostic("missing-dimensions", id, assembly.excluded.find(e => e.occurrenceId === id)!.reasons.join(" "))];
    else if (!review) blocked = [diagnostic("unresolved-constraints", id, "A current exact stock/rotation/active-face planning review is required.")];
    else {
      const stock = stocks.find(s => s.identity.id === review.stockId);
      if (!stock) blocked = [diagnostic("missing-stock", id, "Selected stock identity is not configured.")];
      else {
        blocked = candidateDiagnostics(c, review, stock);
        const options = orientations(c, review, stock, inputs.settings);
        if (!blocked.length && !options.length) blocked.push(diagnostic("grain-prevents-fit", id, "No reviewed orientation satisfies physical grain/stock direction and rotation constraints.", "proven-for-selected-stock"));
        if (!blocked.length) job.included.push({ kind: "resolved-planning-candidate", occurrenceId: id, candidate: c, stockId: stock.identity.id,
          groupId: dimensionReference(fingerprint({ material: stock.material, thickness: stock.thickness, stock: stock.identity, grainAxis: stock.grainAxis, grainSense: stock.grainSense, faces: stock.faces })), review, orientations: options });
      }
    }
    if (blocked.length) job.blocked.push({ kind: "blocked-demand", occurrenceId: id, diagnostics: blocked });
    job.demand.push({ kind: "project-component-demand", occurrenceId: id, quantity: 1, disposition: blocked.length ? "blocked" : "included", exclusionReason: null });
  }
  job.scope = job.included.length === job.demand.length ? "complete-project" : "partial-project";
  job.binding = jobBinding(job);
  freeze(job);
  frozenBindings.set(job, job.binding);
  jobInputs.set(job, {projection, projectId, ...structuredClone({stocks: inputs.stocks, settings: inputs.settings, reviews: inputs.reviews, exclusions: inputs.exclusions})});
  return job;
}
/** Re-run at the consumer boundary with the live applied source and settings.
 * Draft forms and viewer-only offsets never enter PlanningJobInputs. */
export function assertCurrentPlanningJob(job: PlanningJob, current: PlanningJobInputs): void {
  const receipt = jobInputs.get(job);
  if (receipt) {
    try {
      verifyAppliedManufacturingProjection(current.source, current.document, current.config, current.projectId, receipt.projection);
      if (current.projectId !== receipt.projectId || !equalManufacturingData(current.projection, receipt.projection) || !equalManufacturingData(current.stocks, receipt.stocks) || !equalManufacturingData(current.settings, receipt.settings) || !equalManufacturingData(current.reviews, receipt.reviews) || !equalManufacturingData(current.exclusions, receipt.exclusions)) throw new Error("Changed planning configuration.");
      return;
    } catch { throw new PlanningInputError([diagnostic("stale-source", null, "Applied source or planning configuration changed; recompute.")]); }
  }
  if (!equalManufacturingData(job, createPlanningJob(current))) throw new PlanningInputError([diagnostic("stale-source", null, "Planning inputs changed; the result is historic and must be recomputed.")]);
}
