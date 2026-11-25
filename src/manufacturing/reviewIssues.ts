import type { FurnitureResult } from "../furniture";
import type { EdgeKey, FaceKey, ManufacturingDiagnostic, PanelManufacturingDocument } from "./types";
import { validatePanelManufacturingDocument } from "./validation";
import { manufacturingFingerprint as fingerprint } from "./canonical";
import { EDGE_KEYS, FACE_KEYS, panelEdgeId, panelFaceId } from "./topology";

export type ReviewCategory = "blocker" | "unverified" | "missing" | "information";
export type EditorCategory = "material" | "grain" | "edge" | "face" | "finish" | "general";
export interface PanelFocusTarget { category: EditorCategory; face?: FaceKey; edge?: EdgeKey }
export interface ScheduleProof { engineeringRevision: string; appliedFingerprint: string; sourceEvidenceFingerprint: string }
export interface PanelNavigationRequest extends ScheduleProof { componentId?: string; target: PanelFocusTarget }
export interface PanelNavigationIntent extends PanelNavigationRequest { serial: number }
export interface IssueEvidence { origin: "engineering" | "manufacturing"; code: string; severity: "error" | "warning" | "info"; message: string; componentId?: string; componentIds?: string[]; path?: string }
export interface ReviewIssue { id: string; category: ReviewCategory; title: string; target: PanelFocusTarget; componentIds: string[]; evidence: IssueEvidence[]; generic: boolean }
export interface ManufacturingReview { proof: ScheduleProof; current: boolean; issues: ReviewIssue[] }
export const REVIEW_LABELS: Record<ReviewCategory, string> = { blocker: "Engineering blockers", unverified: "Unverified / provisional source", missing: "Specifications to review", information: "Informational notes" };
export const scheduleProof = (source: FurnitureResult, properties: PanelManufacturingDocument | null): ScheduleProof => ({ engineeringRevision: source.specificationRevision, appliedFingerprint: fingerprint(properties), sourceEvidenceFingerprint: fingerprint(source.issues) });
/** Map only supported physical paths. Optional extensions/process fields use generic review. */
export function diagnosticTarget(d: Pick<ManufacturingDiagnostic, "componentId" | "path">): PanelFocusTarget {
  const path = d.path ?? "", id = d.componentId;
  if (path === "material" || path.startsWith("material/")) return { category: "material" };
  if (path === "grain") return { category: "grain" };
  if (id) {
    for (const face of FACE_KEYS) {
      const prefix = `faces/${panelFaceId(id, face)}`;
      if (path === `${prefix}/requirements` || path.startsWith(`${prefix}/requirements/`)) return { category: "face", face };
      if (path === `${prefix}/finish` || path.startsWith(`${prefix}/finish/`)) return { category: "finish", face };
    }
    for (const edge of EDGE_KEYS) if (path === `edges/${panelEdgeId(id, edge)}/treatment` || path.startsWith(`edges/${panelEdgeId(id, edge)}/treatment/`)) return { category: "edge", edge };
  }
  return { category: "general" };
}
function title(d: ManufacturingDiagnostic, target: PanelFocusTarget): string {
  const suffix = d.code === "provisional-property" ? "has provisional information" : d.code === "unresolved-property" ? "needs specification review" : "needs review";
  if (target.category === "material") return `${d.path === "material/grade" ? "Material grade" : d.path?.includes("catalogue") ? "Pinned material source" : "Material"} ${suffix}`;
  if (target.category === "grain") return `Grain direction ${suffix}`;
  if (target.category === "edge") return `Physical edge ${EDGE_KEYS.indexOf(target.edge!) + 1} treatment ${suffix}`;
  if (target.category === "face" || target.category === "finish") return `Face ${target.face!.toUpperCase()} ${target.category === "finish" ? "finish" : "appearance requirements"} ${target.category === "face" ? suffix.replace(/^needs/, "need").replace(/^has/, "have") : suffix}`;
  if (d.path === "grainMatching") return "Grain matching remains unverified or unstated";
  if (d.path === "otherRequirements") return "Additional requirements are unstated; review if needed";
  if (d.path === "stockOrientation") return "Stock orientation needs review";
  return d.message;
}
/** Derived evidence only. Every diagnostic remains inspectable; no readiness score. */
export function createManufacturingReview(source: FurnitureResult, properties: PanelManufacturingDocument | null): ManufacturingReview {
  const validation = properties ? validatePanelManufacturingDocument(properties, source) : null;
  const current = !!validation?.valid && source.geometryValid;
  const physicalIds = source.components.filter(c => c.kind === "panel").map(c => c.id);
  const issues = new Map<string, ReviewIssue>();
  function add(category: ReviewCategory, label: string, target: PanelFocusTarget, evidence: IssueEvidence, ids: string[], generic = false) {
    const key = fingerprint({ category, label, target, code: evidence.code, generic });
    const group = issues.get(key) ?? { id: key, category, title: label, target, evidence: [], componentIds: [], generic };
    group.evidence.push(evidence); group.componentIds = [...new Set([...group.componentIds, ...ids])]; issues.set(key, group);
  }
  for (const d of validation?.diagnostics ?? []) {
    const target = diagnosticTarget(d), optional = ["grainMatching", "otherRequirements"].includes(d.path ?? "");
    const category: ReviewCategory = d.severity === "error" ? "blocker" : d.code === "provisional-property" ? "unverified" : optional || d.code === "incomplete-matching" ? "information" : "missing";
    const ids = d.componentId && physicalIds.includes(d.componentId) ? [d.componentId] : [];
    add(category, title(d, target), target, { origin: "manufacturing", ...d }, ids, !current || !ids.length || target.category === "general");
  }
  for (const d of source.issues) {
    const category: ReviewCategory = d.severity === "error" ? "blocker" : d.severity === "warning" ? "unverified" : "information";
    const ids = (d.componentIds ?? []).filter(id => physicalIds.includes(id));
    const labels: Record<string, string> = { materials: "Materials", carcassJoinery: "Carcass joinery", backFixing: "Back fixing", drawerConstruction: "Drawer construction", runners: "Runners", frontFixing: "Front fixing", loadAndStability: "Loads and stability" };
    const label = d.code.startsWith("unverified:") && labels[d.code.slice(11)] ? `${labels[d.code.slice(11)]} need source verification` : d.message;
    add(category, label, { category: "general" }, { origin: "engineering", code: d.code, severity: d.severity, message: d.message, ...(d.componentIds ? { componentIds: d.componentIds } : {}) }, ids, true);
  }
  return { proof: scheduleProof(source, properties), current, issues: [...issues.values()] };
}
/** Re-check at the owner, not just when links render. A generic source review is safe
 * even when geometry is invalid; field actions require a current complete document. */
export function canNavigateManufacturing(request: PanelNavigationRequest, source: FurnitureResult, properties: PanelManufacturingDocument | null): boolean {
  const proof = scheduleProof(source, properties);
  if (request.engineeringRevision !== proof.engineeringRevision || request.appliedFingerprint !== proof.appliedFingerprint || request.sourceEvidenceFingerprint !== proof.sourceEvidenceFingerprint) return false;
  const { category, face, edge } = request.target;
  if (!["material", "grain", "edge", "face", "finish", "general"].includes(category) || (category !== "edge" && edge !== undefined) || (!["face", "finish"].includes(category) && face !== undefined)) return false;
  if (category === "general" && request.componentId === undefined) return true;
  if (!properties || !validatePanelManufacturingDocument(properties, source).valid || !source.geometryValid || !source.components.some(p => p.kind === "panel" && p.id === request.componentId) || !properties.panels.some(p => p.componentId === request.componentId)) return false;
  if (!["material", "grain", "edge", "face", "finish", "general"].includes(request.target.category)) return false;
  if (request.target.category === "edge") return !!request.target.edge && EDGE_KEYS.includes(request.target.edge);
  if (["face", "finish"].includes(request.target.category)) return !!request.target.face && FACE_KEYS.includes(request.target.face);
  return request.target.face === undefined && request.target.edge === undefined;
}
