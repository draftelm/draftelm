import type { PlanningJob, PlanningSheet, Utilisation } from "./contracts";
import { usable } from "./constraints";
/** Areas of disjoint cut-tree regions, never expanded per-part rectangles. */
export function sheetMetrics(job: PlanningJob, sheet: PlanningSheet): Utilisation {
  const stock = job.stocks.find(s => s.identity.id === sheet.stockId)!;
  const r = usable(stock, job.settings), rawArea = stock.sheetU * stock.sheetV, usableArea = r.width * r.height;
  const placedArea = sheet.placements.reduce((a, p) => a + p.blank.u * p.blank.v, 0);
  const kerfArea = sheet.nodes.reduce((a, n) => a + (n.kind === "cut" ? n.kerf * (n.axis === "x" ? n.rect.height : n.rect.width) : 0), 0);
  const residualArea = sheet.nodes.reduce((a, n) => a + (n.kind === "residual" ? n.rect.width * n.rect.height : 0), 0);
  return { rawArea, usableArea, placedArea, trimArea: rawArea - usableArea, kerfArea, residualArea,
    rawUtilisation: placedArea / rawArea, usableUtilisation: placedArea / usableArea,
    sheets: 1, placed: sheet.placements.length, unplaced: 0 };
}
export function layoutMetrics(job: PlanningJob, sheets: PlanningSheet[], unplaced: number): Utilisation {
  const m: Utilisation = { rawArea: 0, usableArea: 0, placedArea: 0, trimArea: 0, kerfArea: 0, residualArea: 0, rawUtilisation: 0, usableUtilisation: 0, sheets: sheets.length, placed: 0, unplaced };
  for (const sheet of sheets) {
    const s = sheetMetrics(job, sheet);
    for (const k of ["rawArea", "usableArea", "placedArea", "trimArea", "kerfArea", "residualArea", "placed"] as const) m[k] += s[k];
  }
  m.rawUtilisation = m.rawArea ? m.placedArea / m.rawArea : 0;
  m.usableUtilisation = m.usableArea ? m.placedArea / m.usableArea : 0;
  return m;
}
