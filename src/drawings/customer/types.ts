import type { Point2, Projection, Rect } from "../types";
import type { DrawingSourceBindingV1 } from "../audiences";

export const CUSTOMER_SHEETS = [
  { id: "CD-001", title: "Product presentation" },
  { id: "CD-002", title: "Overall arrangement" },
  { id: "CD-003", title: "Interior configuration" },
] as const;
export type CustomerSheetId = typeof CUSTOMER_SHEETS[number]["id"];
export type AppearanceRole = "carcass" | "fronts" | "interiors";
/** Presentation preferences only. No geometry, source snapshots or approval. */
export interface CustomerDrawingPreferencesV1 {
  schemaVersion: 1;
  selectedSheets: CustomerSheetId[];
  paper: "A3" | "A4";
  colourMode: "colour" | "monochrome";
  metadata: { title: string; company: string; customer: string; reference: string; revision: string; notes: string };
  /** Explicit user-indicative colours; absence uses labelled representative colours. */
  colours: Partial<Record<AppearanceRole, string>>;
}
export type CustomerEntity =
  | { kind: "line"; from: Point2; to: Point2; width: number; colour: string; componentId?: string }
  | { kind: "polygon"; points: Point2[]; contours?: Point2[][]; colour: string; componentId?: string }
  | { kind: "text"; at: Point2; text: string; size: number; colour: string; bold?: boolean; align?: "middle" | "right"; rotation?: number };
export interface CustomerView {
  id: string; projection: Projection; frame: Rect; scale: number; panelIds: string[];
  /** Original model positions are never changed by presentation visibility. */
  omittedPanelIds: string[];
}
export interface CustomerMaterialSummary { label: string; panelIds: string[]; text: string }
export interface CustomerSheet {
  id: string; family: CustomerSheetId; title: string; format: "A3"|"A4";
  widthMm: number; heightMm: number; page: number; total: number;
  entities: CustomerEntity[]; views: CustomerView[];
}
export interface CustomerDrawingDocumentV1 {
  schemaVersion: 1; audience: "customer"; recipeVersion: "customer-presentation-1";
  project: { id: string; name: string }; source: DrawingSourceBindingV1;
  preferences: CustomerDrawingPreferencesV1;
  inputFingerprint: string; outputFingerprint: string; sourceLabel: string;
  envelope: { width: number; height: number; depth: number; units: "mm"; status: "nominal-closed-panel-envelope" };
  carcass: { width: number; height: number; depth: number };
  drawerCount: number; materialSummaries: CustomerMaterialSummary[];
  sheets: CustomerSheet[]; pdfIssues: string[];
  status: "Design proposal - Not for manufacture";
  manufacturingReady: false; complianceVerified: false;
}
