import type { DrawingSheet, PlotEntity, Rect } from "./types";
import { containsRect, overlaps, primitiveBounds, segmentHitsRect } from "./annotationGeometry";
import { manufacturingSheetRegions } from "./presentation";
import { titleBlockExtraHeight } from "./layout";

export interface PresentationFinding {
  kind: "page-boundary" | "text-collision" | "dimension-text-crossing" | "title-intrusion";
  entity: number; other?: number; sourceId?: string;
}
/** Conservative one-em envelopes are review findings, not assertions that ink
 * actually overlaps. Full source/semantic validity remains in assertGADocument.
 * Same-source dimension lines intentionally meet their own arrows/extensions. */
export function assessManufacturingPresentation(sheet: DrawingSheet, entities: PlotEntity[]) {
  const regions = manufacturingSheetRegions({ width: sheet.widthMm, height: sheet.heightMm }, titleBlockExtraHeight(sheet.metadata));
  const page: Rect = { x: 0, y: 0, width: sheet.widthMm, height: sheet.heightMm };
  const findings: PresentationFinding[] = [], boxes = entities.map(primitiveBounds);
  const add = (kind: PresentationFinding["kind"], entity: number, other?: number) => findings.push({ kind, entity, ...(other === undefined ? {} : { other }), ...(entities[entity].sourceId ? { sourceId: entities[entity].sourceId } : {}) });
  entities.forEach((e, i) => {
    if (!containsRect(page, boxes[i])) add("page-boundary", i);
    if (e.sourceId && e.kind === "text" && sheet.viewports.some(v => v.dimensions.some(d => d.id === e.sourceId)) && overlaps(boxes[i], regions.title)) add("title-intrusion", i);
    if (e.kind !== "text") return;
    entities.slice(i + 1).forEach((other, offset) => { if (other.kind === "text" && overlaps(boxes[i], boxes[i + offset + 1])) add("text-collision", i, i + offset + 1); });
    if (!e.sourceId || !sheet.viewports.some(v => v.dimensions.some(d => d.id === e.sourceId))) return;
    entities.forEach((other, j) => {
      if (other.kind === "line" && ["dimension", "extension"].includes(other.strokeRole ?? "") && segmentHitsRect(other.from, other.to, boxes[i], 0)) add("dimension-text-crossing", i, j);
    });
  });
  return { policy: "manufacturing-print-review-1" as const, sheetId: sheet.id, regions, findings };
}

/** Use the PDF's actual embedded font advance for export bounds, including rotated
 * dimension text. A conservative cap-height/descender envelope is intentional. */
export function measuredPlotBounds(entity: PlotEntity, textAdvance?: number): Rect {
  if (entity.kind !== "text" || textAdvance === undefined) return primitiveBounds(entity);
  const left = entity.align === "middle" ? -textAdvance / 2 : 0, angle = (entity.rotation ?? 0) * Math.PI / 180;
  const points = [[left, -entity.size], [left + textAdvance, -entity.size], [left + textAdvance, entity.size * 0.2], [left, entity.size * 0.2]].map(([x, y]) => ({
    x: entity.at.x + x * Math.cos(angle) - y * Math.sin(angle), y: entity.at.y + x * Math.sin(angle) + y * Math.cos(angle),
  }));
  const x = Math.min(...points.map(p => p.x)), y = Math.min(...points.map(p => p.y));
  return { x, y, width: Math.max(...points.map(p => p.x)) - x, height: Math.max(...points.map(p => p.y)) - y };
}
export function assertPlotInsidePage(sheet: DrawingSheet, entity: PlotEntity, textAdvance?: number): void {
  const bounds = measuredPlotBounds(entity, textAdvance);
  const points = [bounds.x, bounds.y, bounds.width, bounds.height];
  if (points.some(v => !Number.isFinite(v)) || bounds.x < 0 || bounds.y < 0 || bounds.x + bounds.width > sheet.widthMm || bounds.y + bounds.height > sheet.heightMm) {
    throw new Error(`Drawing ${sheet.id} contains ink outside its physical page. Use more drawing space or a continuation sheet; text is not reduced to fit.`);
  }
}
