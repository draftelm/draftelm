/** Phase 5D.5A contracts, extended by the pure 5D.5B solver and reused by
 * 5D.5C.1 catalogue pins/assignment previews. Outside the manufacturing barrel;
 * 5D.5C.2 shares applied stage projections across inspector, BOM, schedule and drawings. */
import type { CatalogueReference } from "../catalogue";
import type { EdgeKey, FaceKey, GrainSpecification, PanelOrientation } from "../types";

export type DimensionAxis = "u" | "v" | "t";
export type DimensionStage = "nominal-design" | "required-finished" | "prepared-substrate" | "initial-cutting-blank";
export type Requirement<T> = { state: "known"; value: T } | { state: "missing" | "unresolved"; reason: string };
export interface DimensionsMm { u: number; v: number; t: number }
export type DimensionConvention = "finished-envelope" | "prepared-substrate" | "construction-reference";
export interface VersionPin { id: string; version: number; fingerprint: string }
export interface DimensionBinding {
  projectId: string; occurrenceId: string; assemblyId: string; sourceBomId: string;
  manufacturingVariantId: string; engineeringRevision: string;
  appliedSpecificationFingerprint: string; sourceSnapshot: string;
}
export interface RuleSource {
  kind: "manufacturer-product-property" | "company-process-setting" | "project-override" | "illustrative" | "unverified-user-input" | "manufacturer-supplied-evidence";
  reference: string; revision: string;
}
/** Supplied approval assertions need a future authority resolver. Strings alone
 * cannot authorise production. Product evidence never approves a shop process. */
export type RuleApproval =
  | { status: "unreviewed" | "illustrative"; reason: string }
  | { status: "authorised"; authorityRef: string; evidenceRefs: string[]; subjectFingerprint: string };
export interface RuleApplicability {
  materialSystemId: string; stockMaterialId: string;
  materialPin: VersionPin;
  convention: DimensionConvention;
}
export interface RuleParameter {
  name: string; value: Requirement<number>; units: "mm";
  /** Explicit applicable rule domain, not a manufacturing tolerance or default. */
  supportedRangeMm?: { min: number; max: number };
}
export interface DimensionRule {
  pin: VersionPin; source: RuleSource; approval: RuleApproval;
  applicability: RuleApplicability; units: "mm";
  operation: "edge-application" | "pre-milling" | "blank-preparation" | "trimming" | "surface-finishing" | "other";
  /** One effect at one transition. Duplicate keys are conflicts, never added twice. */
  effectKey: string; from: DimensionStage; to: DimensionStage;
  target: { kind: "axis"; axis: DimensionAxis } | { kind: "edge"; edge: EdgeKey } | { kind: "face"; face: FaceKey };
  parameters: RuleParameter[];
  /** Future engine supports only reviewed operation families; no executable strings. */
  semantics: "outside-effective-build-up" | "material-removal-allowance" | "unsupported";
  /** 5B edge effect applicability binds the exact applied product, or deliberate
   * no treatment. Neither nominal thickness nor a product name proves build-up. */
  supportedEdge?: { treatment: "none" | "edge-band"; product: CatalogueReference | null };
}
export interface ManufacturingProcessProfile {
  pin: VersionPin; owner: { kind: "company" | "project"; id: string };
  applicability: RuleApplicability; source: RuleSource; approval: RuleApproval;
  /** The complete operation sequence is explicit, including a deliberate empty list. */
  rules: DimensionRule[];
  /** Recorded references are provenance, never independently trusted approval. */
  evidence?: { kind: RuleSource["kind"]; reference: string; revision: string }[];
  incompatibleRuleIds: [string, string][];
  /** Optional only for backwards compatibility with the 5A preflight seam.
   * The 5B solver requires this exact family and sequence. */
  supportedFamily?: {
    id: "rectangular-prefaced-mfc-1";
    sequence: readonly ["initial-cutting-blank", "substrate-preparation", "prepared-substrate", "applied-edging", "required-finished"];
    thickness: "unchanged";
  };
}
export interface PhysicalDimensionFrame {
  orientation: PanelOrientation;
  /** Fixed local manufacturing length U, width V, thickness T. Never size-sort. */
  edges: Record<EdgeKey, { edgeId: string; affects: "u" | "v" }>;
  faces: Record<FaceKey, string>;
}
export interface EdgeDimensionInput {
  treatment: "none" | "specified" | "unknown";
  product: Requirement<CatalogueReference>;
  nominalProductThicknessMm: Requirement<number>;
  effectiveBuildUpMm: Requirement<number>;
  /** Width/overhang/flush trimming are independent from in-plane build-up. */
  stripWidthMm: Requirement<number>;
  thicknessOverhangMm: Requirement<number>;
}
export interface ApprovedDimensionOverride {
  id: string; replacesRule: VersionPin; replacement: DimensionRule;
  approval: RuleApproval; binding: DimensionBinding;
}
export interface DimensionCalculationInput {
  contractVersion: "manufacturing-dimensions-proposal-1"; units: "mm";
  binding: DimensionBinding; nominal: DimensionsMm;
  convention: Requirement<DimensionConvention>;
  frame: PhysicalDimensionFrame;
  material: Requirement<{ stockMaterialId: string; materialSystemId: string; product: CatalogueReference }>;
  rawStockThicknessMm: Requirement<number>;
  finishedThicknessMm: Requirement<number>;
  edges: Record<EdgeKey, EdgeDimensionInput>;
  surfaceTreatments: Record<FaceKey, Requirement<{ product: CatalogueReference | null; dimensionalRule: VersionPin }>>;
  grain: Requirement<GrainSpecification>;
  process: Requirement<ManufacturingProcessProfile>;
  expectedProcessPin: Requirement<VersionPin>;
  overrides: ApprovedDimensionOverride[];
  precision: { calculation: "binary64-no-intermediate-rounding"; displayDecimalPlaces: number };
  /** Absent on legacy 5A inputs: absence blocks the 5B solver. Never inferred
   * from a material name, catalogue thickness, rectangular mesh or file load. */
  supportedConstruction?: Requirement<{
    family: "rectangular-prefaced-mfc-1";
    geometry: "rectangular"; materialFamily: "pre-faced-mfc";
    conventionSource: RuleSource;
    sourceDimensionsMm: { x: number; y: number; z: number };
    thicknessAxis: "x" | "y" | "z";
    expectedRulePins: VersionPin[];
    faceConstraint: Requirement<{ active: FaceKey; reversalAllowed: boolean }>;
    allowedRotations: Requirement<(0 | 90 | 180 | 270)[]>;
  }>;
}
export type DimensionDiagnosticCode =
  | "invalid-number" | "unknown-material" | "unknown-edge-thickness" | "unknown-effective-build-up"
  | "missing-convention" | "missing-profile" | "unapproved-rule" | "incompatible-process"
  | "ambiguous-edge-mapping" | "conflicting-overrides" | "missing-source" | "stale-version"
  | "stale-binding" | "conflicting-allowances" | "impossible-dimension" | "unresolved-requirement";
export interface DimensionDiagnostic {
  code: DimensionDiagnosticCode; path: string; occurrenceId: string;
  ruleId?: string; message: string; action: string;
}
export interface DimensionContribution {
  rule: VersionPin; source: RuleSource; from: DimensionStage; to: DimensionStage;
  axis: DimensionAxis; edge?: EdgeKey; face?: FaceKey;
  effectKey: string; deltaMm: number;
  kind: "build-up-compensation" | "machine-operation-allowance" | "surface-finish";
}
/** Pure stage results; arithmetic is independent of production authority. */
export interface DimensionCalculationOutput {
  binding: DimensionBinding; inputFingerprint: string; processPin: Requirement<VersionPin>;
  nominal: DimensionsMm;
  finished: Requirement<DimensionsMm>; preparedSubstrate: Requirement<DimensionsMm>;
  cuttingBlank: Requirement<DimensionsMm>;
  rawStockThicknessMm: Requirement<number>; finishedThicknessMm: Requirement<number>;
  contributions: DimensionContribution[]; rules: VersionPin[]; sources: RuleSource[];
  unresolved: DimensionDiagnostic[];
  calculation: "blocked" | "illustrative" | "calculated-unverified" | "source-verified";
  approval: { status: "unverified"; reasons: string[] };
  sequence: string[];
  perEdge: Record<EdgeKey, { axis: "u" | "v"; effectiveBuildUpMm: Requirement<number>; preparationRemovalMm: Requirement<number> }>;
  perAxis: Record<"u" | "v", { totalBuildUpMm: Requirement<number>; totalPreparationRemovalMm: Requirement<number> }>;
  compatibilitySignature: Requirement<string>;
  cuttingEligibility: { status: "blocked"; reasons: string[] } | { status: "eligible"; authorisationRef: string; scopeFingerprint: string };
  manufacturingReady: false; projectRelease: "not-released";
}
/** Future 5N.1 handoff, never constructible from the existing BOM cutSize alone.
 * An authority-aware boundary must revalidate pins, scope and unresolved records. */
export interface TrustedNestingComponent {
  binding: DimensionBinding; exactOccurrenceIds: string[]; quantity: number;
  dimensionResultFingerprint: string;
  cuttingBlankMm: DimensionsMm;
  eligibility: { status: "eligible"; authorisationRef: string; scopeFingerprint: string };
  materialPin: CatalogueReference; stockIdentity: VersionPin;
  rawStockThicknessMm: number; grain: GrainSpecification;
  allowedRotations: (0 | 90 | 180 | 270)[];
  faceConstraint: { active: FaceKey; reversalAllowed: boolean };
  frame: PhysicalDimensionFrame; processPin: VersionPin;
  compatibilitySignature: string; rulePins: VersionPin[];
  unresolved: []; manufacturingReady: false;
}
