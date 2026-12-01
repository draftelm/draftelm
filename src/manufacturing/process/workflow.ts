import type { FurnitureResult } from "../../furniture";
import type { ManufacturingCatalogue } from "../catalogue";
import { parseManufacturingCatalogue } from "../catalogue";
import { manufacturingFingerprint as fingerprint } from "../canonical";
import { assertPanelManufacturingDocument } from "../validation";
import { resolvePanelManufacturing } from "../variants";
import type { PanelManufacturingDocument } from "../types";
import { assertCurrentReviewedConsent } from "../proposals";
import type { DimensionCalculationOutput } from "../dimensions/contracts";
import { effectiveProcessAssignment, processAssignmentKey, proposeProcessAssignment } from "./assignments";
import type { ProcessAssignment, ProcessConfiguration, ProcessOverride } from "./assignments";
import { calculateProcessOccurrence } from "./calculations";
import { processProfileKey, processProfileFingerprint } from "./library";

export interface ProcessReview {
  sourceRevision: string; documentFingerprint: string; configurationFingerprint: string; catalogueFingerprint: string; proposalFingerprint: string; projectId: string;
  componentIds: string[]; proposedScopeIds: string[]; removedFromScope: string[]; preservedExceptions: string[];
  rows: { componentId: string; before: string; after: string; assignmentSource: string; previous: DimensionCalculationOutput; proposed: DimensionCalculationOutput; preserved: boolean; previousOverrides: ProcessOverride[]; proposedOverrides: ProcessOverride[] }[];
  conflicts: string[]; missingRequirements: { componentId: string; path: string; message: string }[];
  approval: "unverified; production cutting blocked";
}
const label = (a: ProcessAssignment | null) => a ? `${a.profile.entry.name} · v${a.profile.entry.profile.pin.version}` : "No process profile";
export function reviewProcessAssignment(document: PanelManufacturingDocument, source: FurnitureResult, current: ProcessConfiguration, proposal: ProcessAssignment, catalogue: ManufacturingCatalogue, projectId: string): ProcessReview {
  assertPanelManufacturingDocument(document, source); parseManufacturingCatalogue(JSON.stringify(catalogue));
  if (proposal.engineeringRevision !== source.specificationRevision) throw new Error("Review process assignments against the current engineering revision.");
  const next = proposeProcessAssignment(current, proposal, source);
  const local = catalogue.id === proposal.profile.catalogueId ? catalogue.processProfiles?.find(e => processProfileKey(e) === processProfileKey(proposal.profile.entry)) : undefined;
  if (local && processProfileFingerprint(local) !== proposal.profile.fingerprint) throw new Error("Process version conflicts with its immutable library pin.");
  const replaced=current.assignments.find(a=>processAssignmentKey(a)===processAssignmentKey(proposal));
  const affectedIds=[...new Set([...proposal.scope.componentIds,...replaced?.scope.componentIds??[]])].sort();
  const review: ProcessReview = { sourceRevision: source.specificationRevision, documentFingerprint: fingerprint(document), configurationFingerprint: fingerprint(current), catalogueFingerprint: fingerprint(catalogue), proposalFingerprint: fingerprint(proposal), projectId,
    componentIds: affectedIds, proposedScopeIds:[...proposal.scope.componentIds].sort(), removedFromScope:(replaced?.scope.componentIds??[]).filter(id=>!proposal.scope.componentIds.includes(id)).sort(), preservedExceptions: [], rows: [], conflicts: [], missingRequirements: [], approval: "unverified; production cutting blocked" };
  const plan=resolvePanelManufacturing(source,document);
  for (const id of review.componentIds) {
    const before = effectiveProcessAssignment(current, id), after = effectiveProcessAssignment(next, id);
    const preserved = !!after && before?.scope.kind===after.scope.kind && before.scope.key===after.scope.key && after !== next.assignments.find(a => processAssignmentKey(a)===processAssignmentKey(proposal));
    if (preserved) review.preservedExceptions.push(id);
    const previous = calculateProcessOccurrence(source, document, current, projectId, id,plan), proposed = calculateProcessOccurrence(source, document, next, projectId, id,plan);
    review.rows.push({ componentId: id, before: label(before), after: label(after), assignmentSource: after?`${after.scope.kind} · ${after.scope.key}`:"No assignment", previous, proposed, preserved, previousOverrides:structuredClone(before?.overrides??[]),proposedOverrides:structuredClone(after?.overrides??[]) });
    // Unsupported effects/materials and impossible dimensions cannot become an
    // applied process configuration. Missing values may remain explicitly draft.
    if (!preserved&&proposal.scope.componentIds.includes(id)) for (const d of proposed.unresolved.filter(d => ["incompatible-process", "invalid-number", "impossible-dimension", "ambiguous-edge-mapping", "conflicting-allowances", "conflicting-overrides", "stale-binding", "stale-version"].includes(d.code))) review.conflicts.push(`${id}: ${d.message}`);
    for (const d of proposed.unresolved.filter(d => d.code !== "unapproved-rule")) review.missingRequirements.push({ componentId: id, path: d.path, message: d.message });
  }
  return review;
}
export function applyReviewedProcessAssignment(document: PanelManufacturingDocument, source: FurnitureResult, current: ProcessConfiguration, proposal: ProcessAssignment, catalogue: ManufacturingCatalogue, projectId: string, review: ProcessReview | null, confirmed: boolean): ProcessConfiguration {
  const now = reviewProcessAssignment(document, source, current, proposal, catalogue, projectId);
  assertCurrentReviewedConsent(now, review, confirmed);
  if (now.conflicts.length) throw new Error("Resolve process conflicts before Apply. Missing data remains unresolved; no cutting approval is granted.");
  return proposeProcessAssignment(current, proposal, source);
}
