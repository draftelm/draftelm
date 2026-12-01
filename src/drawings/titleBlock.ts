import { plotProjectionSymbol } from "./projectionSymbol";
import type { DrawingDocument, DrawingSheet, PlotEntity, Point2 } from "./types";
import { titleBlockExtraHeight, titleBlockFields, wrapDrawingText } from "./layout";
import { manufacturingSheetRegions } from "./presentation";

/** A single original full-width document block shared by the SVG/PDF plot path.
 * Standard metadata remains in its existing owner. Unknown issue/approval fields
 * are explicit; generating a PDF does not invent an issue event. */
export function plotManufacturingTitleBlock(document: DrawingDocument, sheet: DrawingSheet): PlotEntity[] {
  const extra = titleBlockExtraHeight(sheet.metadata), { title: r } = manufacturingSheetRegions({ width: sheet.widthMm, height: sheet.heightMm }, extra);
  const out: PlotEntity[] = [], m = sheet.metadata;
  const line = (from: Point2, to: Point2) => out.push({ kind: "line", from, to, width: 0.25, role: "sheet", strokeRole: "title-block" });
  const text = (x: number, y: number, value: string, size: number, bold = false) => out.push({ kind: "text", at: { x, y }, text: value, size, bold });
  const rule = (offset: number) => line({ x: r.x, y: r.y + offset }, { x: r.x + r.width, y: r.y + offset });
  rule(0); rule(12); rule(24);
  const fields = (offset: number, entries: [string, string, number][], height = 12) => {
    let left = r.x;
    for (const [label, value, fraction] of entries) {
      const width = r.width * fraction;
      if (left > r.x) line({ x: left, y: r.y + offset }, { x: left, y: r.y + offset + height });
      text(left + 2, r.y + offset + (height === 10 ? 2.5 : 3), label, 2);
      const size = offset === 0 ? 2.8 : 2.5;
      const lines = wrapDrawingText(value, width - 4, size);
      // Ordinary drawing titles wrap rather than disappear behind an ellipsis.
      // Very long user revision labels retain the established explicit elision;
      // full metadata is retained in the bound document, never a numeric field.
      const maxLines = 2, advance = height === 10 ? 3.2 : 3.5;
      lines.slice(0, maxLines).forEach((s, i) => text(left + 2, r.y + offset + (height === 10 ? 5.9 : 7) + i * advance,
        lines.length > maxLines && i === maxLines - 1 ? `${s.slice(0, Math.max(0, s.length - 3))}...` : s, size, true));
      left += width;
    }
  };
  fields(0, [["PROJECT", m.projectName, 0.23], ["DRAWING TITLE", m.subject, 0.47], ["DRAWING NUMBER", m.drawingNumber, 0.3]]);
  fields(12, [["REVISION", m.revision, 0.1], ["UNITS", m.units, 0.08], ["SCALE", m.scale, 0.27],
    ["PROJECTION / GA", document.projectionConvention === "first-angle" ? "FIRST-ANGLE" : "THIRD-ANGLE", 0.28],
    ["SHEET", `${m.number}/${m.total}`, 0.12], ["FORMAT", `${sheet.format} landscape`, 0.15]]);
  out.push(...plotProjectionSymbol(document.projectionConvention, { x: r.x + r.width * 0.73 - 22, y: r.y + 18 }));
  const additional = titleBlockFields(m);
  for (let i = 0; i < additional.length; i += 2) {
    fields(24 + i / 2 * 10, additional.slice(i, i + 2).map(f => [f.label, f.value, 0.5]), 10);
    rule(34 + i / 2 * 10);
  }
  text(r.x + 3, r.y + 29 + extra, m.status, 3, true);
  text(r.x + 3, r.y + 34 + extra, document.template === "engineering" ? "Standards assessment pending; no conformity claim." : document.manufacturing?.appliedDimensions ? "Applied stages unverified; production cutting blocked." : "Design geometry only; production cutting blocked.", 2.5);
  const controlX = r.x + r.width * 0.65;
  text(controlX, r.y + 29 + extra, "APPROVAL: Not recorded", 2.5);
  text(controlX, r.y + 34 + extra, "ISSUE DATE: Not recorded", 2.5);
  return out;
}
