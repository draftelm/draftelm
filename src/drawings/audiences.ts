import type { FurnitureResult } from "../furniture";
import { assertPanelManufacturingDocument, collectCatalogueReferences, manufacturingFingerprint } from "../manufacturing";
import type { PanelManufacturingDocument } from "../manufacturing";
import { scheduleProof } from "../manufacturing/reviewIssues";

/** Audience is presentation intent, independent of package, profile and approval. */
export type DrawingAudience = "customer" | "manufacturing";
export const DRAWING_AUDIENCES = [
  { id: "customer", label: "Customer Drawings", panelId: "drawing-audience-panel-customer" },
  { id: "manufacturing", label: "Manufacturing Drawings", panelId: "manufacturing-area-panel-drawings" },
] as const;

/** Provenance only: no duplicate geometry, editable values, drafts or viewer state. */
export interface DrawingSourceBindingV1 {
  schemaVersion: 1;
  engineeringRevision: string;
  appliedFingerprint: string;
  sourceEvidenceFingerprint: string;
  cataloguePinFingerprints: string[];
}
export function drawingSourceBinding(source: FurnitureResult, applied: PanelManufacturingDocument): DrawingSourceBindingV1 {
  assertPanelManufacturingDocument(applied, source);
  return { schemaVersion: 1, ...scheduleProof(source, applied), cataloguePinFingerprints: collectCatalogueReferences(applied).map(pin => pin.fingerprint).sort() };
}
export function drawingSourceIsCurrent(binding: DrawingSourceBindingV1, source: FurnitureResult, applied: PanelManufacturingDocument): boolean {
  try { return manufacturingFingerprint(binding) === manufacturingFingerprint(drawingSourceBinding(source, applied)); }
  catch { return false; }
}

/** Future 9B input design, NOT an accepted project-v1 serialization or generator. */
export type CustomerViewRequestV1 =
  | { kind: "front" | "left" | "right" | "plan" | "isometric" | "perspective" }
  | { kind: "interior"; policy: "explicit-visibility"; visiblePhysicalPanelIds: string[] };
export interface CustomerDrawingConfigurationV1 {
  schemaVersion: 1;
  audience: "customer";
  recipe: { id: "draftelm-customer-presentation"; version: 1 };
  source: DrawingSourceBindingV1;
  identity: { projectId: string; projectName: string; customer?: { name: string; reference?: string } };
  branding: { companyName?: string; logo?: { assetId: string; contentHash: string; usageRights: "authorised" } };
  overallDimensions: { units: "mm"; policy: "closed-physical-panel-envelope"; status: "nominal" };
  appearance: { policy: "indicative-applied-values"; colours: { componentId: string; colour: string; status: "provisional"; source: "user-indicative" }[] };
  materialAndFinishSummary: { source: "applied"; physicalPanelIds: string[]; showUnspecified: true };
  selectedSheets: { id: string; views: CustomerViewRequestV1[] }[];
  notes: { id: string; text: string }[];
}
/** Future design-review record, distinct from manufacturing release and project saves.
 * No record is created or persisted by 9A. 9B must validate source/output/actor scope. */
export type CustomerDesignReviewV1 = {
  schemaVersion: 1;
  audience: "customer";
  source: DrawingSourceBindingV1;
  recipeVersion: 1;
  outputHash: string;
  reviewedSheetIds: string[];
  comments: string[];
} & (
  | { state: "not-submitted" }
  | { state: "sent-for-review" | "changes-requested" | "design-reviewed"; actor: { id: string; name: string }; recordedAt: string }
);
