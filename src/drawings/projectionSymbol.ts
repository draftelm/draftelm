import type { PlotEntity, Point2, ProjectionConvention } from "./types";

/** Independently constructed schematic frustum and end view, in paper mm.
 * First-angle places the end view beside the large end; third-angle beside the
 * small end. Proportions are internal presentation choices pending licensed
 * assessment. This symbol identifies the GA arrangement; other views are labelled. */
export function plotProjectionSymbol(convention: ProjectionConvention, at: Point2): PlotEntity[] {
  const out: PlotEntity[] = [], sourceId = `presentation:projection:${convention}`;
  const first = convention === "first-angle", coneX = at.x + (first ? 0 : 9), circleX = at.x + (first ? 13 : 3);
  const line = (from: Point2, to: Point2, centre = false) => out.push({ kind: "line", from, to, width: centre ? 0.18 : 0.3, role: "sheet", strokeRole: centre ? "centre" : "visible-outline", sourceId });
  const points = [{ x: coneX, y: at.y - 1.2 }, { x: coneX + 7, y: at.y - 2.4 }, { x: coneX + 7, y: at.y + 2.4 }, { x: coneX, y: at.y + 1.2 }];
  points.forEach((p, i) => line(p, points[(i + 1) % 4]));
  for (const radius of [2.4, 1.2]) out.push({ kind: "circle", center: { x: circleX, y: at.y }, radius, width: 0.25, sourceId });
  line({ x: at.x - 1, y: at.y }, { x: at.x + 18, y: at.y }, true);
  line({ x: circleX, y: at.y - 3.2 }, { x: circleX, y: at.y + 3.2 }, true);
  return out;
}
