import type { AppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import { createWorkshopSchedule } from "../../manufacturing/schedulePresentation";
import { createManufacturingReview } from "../../manufacturing/reviewIssues";
import { manufacturingNavigationGroups } from "../../manufacturing";

export type UnifiedTask = "design" | "manufacturing" | "inspect" | "drawings";
export type ManufacturingArea = "panels" | "schedule" | "drawings";
/** Professional shell is the default; explicit URLs and the legacy kill switch remain. */
export function unifiedFlag(search: string, enabled?: string) {
  const workspace = new URLSearchParams(search).get("workspace");
  if (workspace === "legacy") return false;
  if (workspace === "unified") return true;
  return enabled !== "0";
}
export const taskArea = (task: UnifiedTask): ManufacturingArea => task === "drawings" ? "drawings" : task === "inspect" ? "schedule" : "panels";
export function dockHeight(value: number) { return Number.isFinite(value) ? Math.max(160, Math.min(520, Math.round(value))) : 240; }
/** Read-only projections, never a second BOM or manufacturing authority. */
export function unifiedInspection(source: FurnitureResult, properties: PanelManufacturingDocument | null, applied?:AppliedManufacturingProjection) {
  const review = createManufacturingReview(source, properties);
  return { review, groups: source.geometryValid ? manufacturingNavigationGroups(source) : [], schedule: review.current && properties ? createWorkshopSchedule(source, properties, applied) : [] };
}
