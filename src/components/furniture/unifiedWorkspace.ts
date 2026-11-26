import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import { createWorkshopSchedule } from "../../manufacturing/schedulePresentation";
import { createManufacturingReview } from "../../manufacturing/reviewIssues";
import { manufacturingNavigationGroups } from "../../manufacturing";

export type UnifiedTask = "design" | "manufacturing" | "inspect" | "drawings";
export type ManufacturingArea = "panels" | "schedule" | "drawings";
export const unifiedFlag = (search: string, enabled?: string) => new URLSearchParams(search).get("workspace") === "unified" || enabled === "1";
export const taskArea = (task: UnifiedTask): ManufacturingArea => task === "drawings" ? "drawings" : task === "inspect" ? "schedule" : "panels";
export function dockHeight(value: number) { return Number.isFinite(value) ? Math.max(160, Math.min(520, Math.round(value))) : 240; }
/** Read-only projections, never a second BOM or manufacturing authority. */
export function unifiedInspection(source: FurnitureResult, properties: PanelManufacturingDocument | null) {
  const review = createManufacturingReview(source, properties);
  return { review, groups: source.geometryValid ? manufacturingNavigationGroups(source) : [], schedule: review.current && properties ? createWorkshopSchedule(source, properties) : [] };
}
