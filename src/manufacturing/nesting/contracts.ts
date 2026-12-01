/** Planning-only rectangular guillotine contracts. Millimetres throughout.
 * Stock origin: raw top-left, X=stock U right, Y=stock V down. Never world XYZ. */
import type { PlanningAssembly, PlanningCandidate } from "../dimensions/planning";
import type { CatalogueReference } from "../catalogue";
import type { FaceKey, FaceRequirements } from "../types";
import type { RuleSource, VersionPin } from "../dimensions/contracts";

export const SOLVER_VERSION = "guillotine-planning-1";
export type DiagnosticCode = "blank-too-large" | "grain-prevents-fit" | "material-mismatch" | "thickness-mismatch" | "missing-stock" | "insufficient-stock" | "unsupported-face" | "continuous-grain-unsupported" | "missing-dimensions" | "unsupported-process" | "stale-source" | "invalid-settings" | "duplicate-occurrence" | "solver-limit" | "heuristic-unplaced" | "unresolved-constraints" | "invalid-layout";
export interface Diagnostic { code: DiagnosticCode; occurrenceId: string | null; message: string; action: string; certainty: "input-blocked" | "proven-for-selected-stock" | "heuristic" }
export class PlanningInputError extends Error {
  constructor(public diagnostics: Diagnostic[]) { super(diagnostics.map(d => d.message).join(" ")); this.name = "PlanningInputError"; }
}
export interface PlanningStock {
  identity: VersionPin; material: CatalogueReference; stockReference: string;
  sheetU: number; sheetV: number; thickness: number;
  grainAxis: "u" | "v" | "non-directional"; grainSense: "positive" | "negative" | "either";
  faces: Record<FaceKey, FaceRequirements>;
  availability: { mode: "finite"; quantity: number } | { mode: "unrestricted-planning" };
  provenance: RuleSource; verification: "unverified-planning-input";
}
/** Explicit supplemental layout review; cannot alter dimensions or established
 * applied constraints. Not process approval, and deliberately not persisted. */
export interface PlanningConstraintReview {
  occurrenceId: string; appliedSourceIdentity: string; inputFingerprint: string;
  stockId: string; rotations: (0 | 90)[]; activeFace: FaceKey;
  source: RuleSource;
}
export interface PlanningSettings {
  kerf: number; trim: { left: number; right: number; top: number; bottom: number };
  trimConvention: "total-perimeter-exclusion-including-boundary-cut";
  mode: "recursive-guillotine"; rotation: "allow-reviewed-90" | "zero-only";
  strategy: "bounded-deterministic-best-fit";
  limits: { maxWork: number; maxComponents: number; maxSheets: number; strategies: number };
}
export interface Orientation {
  rotation: 0 | 90; width: number; height: number;
  grainAxis: "x" | "y" | "non-directional"; grainSense: "positive" | "negative" | "either";
  physicalAxes: { u: "+x" | "+y"; v: "+y" | "-x"; originCorner: "top-left" | "top-right" };
  physicalEdges: { left: string; right: string; top: string; bottom: string };
}
export interface ResolvedPlanningCandidate {
  kind: "resolved-planning-candidate"; occurrenceId: string; candidate: PlanningCandidate;
  stockId: string; groupId: string; review: PlanningConstraintReview; orientations: Orientation[];
}
export interface BlockedDemand { kind: "blocked-demand"; occurrenceId: string; diagnostics: Diagnostic[] }
export interface ProjectComponentDemand {
  kind: "project-component-demand"; occurrenceId: string; quantity: 1;
  disposition: "included" | "blocked" | "explicitly-excluded"; exclusionReason: string | null;
}
export interface PlanningJob {
  kind: "planning-nesting-job"; solverVersion: typeof SOLVER_VERSION;
  appliedSourceIdentity: string; assembly: PlanningAssembly;
  demand: ProjectComponentDemand[]; included: ResolvedPlanningCandidate[]; blocked: BlockedDemand[];
  stocks: PlanningStock[]; settings: PlanningSettings; binding: string;
  scope: "complete-project" | "partial-project"; manufacturingReady: false;
}
export interface Rect { x: number; y: number; width: number; height: number }
interface NodeBase { id: string; parentId: string | null; rect: Rect }
export type CutNode = NodeBase & (
  { kind: "cut"; axis: "x" | "y"; position: number; kerf: number; children: [string, string | null] }
  | { kind: "component"; occurrenceId: string }
  | { kind: "residual" }
);
export interface Placement extends Orientation {
  sheetId: string; stockId: string; occurrenceId: string; variantId: string;
  blank: PlanningCandidate["cuttingBlankMm"]; x: number; y: number;
  faceConstraints: PlanningCandidate["physicalRequirements"]["faces"];
  activeFace: "a"; frame: PlanningCandidate["frame"];
  processPin: VersionPin; rulePins: VersionPin[]; appliedSourceIdentity: string;
  inputFingerprint: string; leafId: string; status: "planning-only";
}
export interface PlanningSheet {
  id: string; stockId: string; rootId: string; nodes: CutNode[]; cutOrder: string[];
  placements: Placement[];
}
export interface Utilisation {
  rawArea: number; usableArea: number; placedArea: number; trimArea: number;
  kerfArea: number; residualArea: number; rawUtilisation: number; usableUtilisation: number;
  sheets: number; placed: number; unplaced: number;
}
export interface PlanningResult {
  kind: "planning-nesting-result"; status: "validated-planning-only"; binding: string;
  solverVersion: typeof SOLVER_VERSION; scope: PlanningJob["scope"];
  sheets: PlanningSheet[]; unplaced: { occurrenceId: string; diagnostics: Diagnostic[] }[];
  reconciliation: { total: number; included: number; blocked: number; excluded: number; placed: number; unplaced: number };
  metrics: Utilisation; perSheet: { sheetId: string; metrics: Utilisation }[];
  search: { strategy: string; attempted: number; work: number; limitReached: boolean; optimality: "not-proven" };
  manufacturingReady: false; productionEligible: false; trustedProductionItems: [];
}
/** Reserved production contract remains the existing authority-aware type. No
 * conversion from PlanningResult or Placement exists. */
export type TrustedProductionCuttingItem = import("../dimensions/contracts").TrustedNestingComponent;
