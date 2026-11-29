import type { DrawingDocument, DrawingSheet, PlotEntity, Point2 } from "./types";
import { drawingPurpose } from "./outputPackages";
import { FORMAL_TEMPLATE_LABEL } from "./generate";
import { titleBlockExtraHeight, viewportNotes, viewportText, wrapDrawingText } from "./layout";
import { clearDimensionExtensions, modelToSheet, plotDimension } from "./dimensionPlot";
import { plotDrawingAnnotations } from "./annotationPlot";
import { assertGADocument } from "./planning/gaValidation";
import { canonicalDrawingSnapshot } from "./planning/gaPlan";
import { plotSectionHatches, plotSectionMarkers } from "./sectionPlot";
import { MANUFACTURING_PRESENTATION as PRESENTATION, manufacturingSheetRegions } from "./presentation";
import { plotManufacturingTitleBlock } from "./titleBlock";
import { DRAWING_TEXT, resolveDrawingStyle, stylePlot } from "./style";
import { plotManufacturingTable } from "./manufacturing";
export { modelToSheet, plotDimension, formatDimension } from "./dimensionPlot";

/** Both SVG and PDF consume these same paper-mm primitives. Text sizes/stroke
 * weights/arrowheads are paper dimensions and do not shrink with viewport scale.
 * Presentation defaults are not assertions of any BS/ISO clause compliance.
 */
export function plotSheet(document: DrawingDocument, sheet: DrawingSheet): PlotEntity[] {
  assertGADocument(document);
  const boundSheet = document.sheets.find(s => s.id === sheet.id);
  if (!boundSheet || (boundSheet !== sheet && canonicalDrawingSnapshot(boundSheet) !== canonicalDrawingSnapshot(sheet))) throw new Error("Drawing sheet does not belong to the bound plan/document. Regenerate the selected sheet.");
  const formal = document.template === "engineering";
  const extraHeight = titleBlockExtraHeight(sheet.metadata);
  const out: PlotEntity[] = [];
  let sheetSourceId: string | undefined;
  let sheetRole: import("./style").StrokeRole = "title-block";
  const line = (a: Point2, b: Point2, width = 0.2) => out.push({ kind: "line", from: a, to: b, width, role: "sheet", strokeRole: sheetRole, ...(sheetSourceId ? { sourceId: sheetSourceId } : {}) });
  const rect = (x: number, y: number, w: number, h: number) => {
    line({ x, y }, { x: x + w, y }); line({ x: x + w, y }, { x: x + w, y: y + h }); line({ x: x + w, y: y + h }, { x, y: y + h }); line({ x, y: y + h }, { x, y });
  };
  const text = (x: number, y: number, value: string, size = 2.5, bold = false) => out.push({ kind: "text", at: { x, y }, text: value, size, bold });
  const regions = manufacturingSheetRegions({ width: sheet.widthMm, height: sheet.heightMm }, extraHeight);
  rect(regions.frame.x, regions.frame.y, regions.frame.width, regions.frame.height);
  for (const e of out) if (e.kind === "line") e.strokeRole = "border";
  text(13, 17, document.manufacturing?.syntheticExample ? "SYNTHETIC EXAMPLE - unverified panel properties; not for manufacture or purchasing" : formal ? FORMAL_TEMPLATE_LABEL : "DRAFTELM - manufacturing documentation", 3, true);
  const purpose = drawingPurpose(document.profile);
  if (purpose !== "custom") {
    const header = out[out.length - 1];
    if (header.kind === "text") header.text += purpose === "workshop" ? " | WORKSHOP" : " | DETAILED ENGINEERING";
  }
  for (const view of sheet.viewports) {
    const { heading } = viewportText(view);
    const noteView = document.manufacturing && !view.manufacturingComponentId && view.projection === "panel-face"
      ? { ...view, annotations: view.annotations.map(note => note === "Nominal blank; grain and edge treatment unspecified." ? "Nominal blank; bound panel properties are separate." : note) } : view;
    const notes = viewportNotes(noteView);
    heading.forEach((value, i) => text(view.frame.x + 3, view.frame.y + 4 + i * PRESENTATION.headingPitch, value, DRAWING_TEXT.heading, true));
    out.push(...plotSectionHatches(view, view.functionalContext ? document.functionalContextPlan?.sections.find(s => s.definition.id === view.functionalContext!.sectionId)?.geometry.cutFaces ?? [] : document.contextualSectionPlan.geometry?.cutFaces ?? []));
    for (const e of view.entities) out.push({ kind: "line", from: modelToSheet(view, e.from), to: modelToSheet(view, e.to), role: "geometry", strokeRole: e.strokeRole ?? (e.sectionRole === "cut" ? "section-cut" : e.sectionRole === "projected" ? "visible-internal" : "visible-outline"), width: 0.3, sourceId: e.id, references: e.references });
    out.push(...plotSectionMarkers(view));
    out.push(...(view.manufacturingInk ?? []));
    for (const d of view.dimensions) out.push(...plotDimension(view, d));
    for (const label of view.referenceLabels ?? []) out.push({ kind: "text", size: 2.5, ...label });
    // Reserved note bands participate in geometry fitting; no text is truncated.
    notes.forEach((note, i) => out.push({ kind: "text", at: { x: view.frame.x + 3, y: view.frame.y + view.frame.height - 3 - (notes.length - 1 - i) * PRESENTATION.notePitch }, size: view.noteTextSizeMm ?? DRAWING_TEXT.note, ...note }));
  }
  if (sheet.manufacturingTable) out.push(...plotManufacturingTable(sheet.manufacturingTable));
  if (sheet.table) {
    sheetRole = "table";
    const table = sheet.table;
    text(13, 23, sheet.metadata.subject, 2.6, true);
    let y = table.frame.y;
    const row = (cells: string[][], height: number, bold: boolean, sourceId?: string) => {
      sheetSourceId = sourceId;
      sheetRole = bold ? "table-header" : "table";
      let x = table.frame.x;
      table.columns.forEach((column, i) => {
        rect(x, y, column.width, height);
        cells[i].forEach((value, j) => {
          if (sourceId) out.push({ kind: "text", at: { x: x + 2, y: y + 2 + table.fontSize + j * table.lineHeight }, text: value, size: table.fontSize, bold, sourceId });
          else text(x + 2, y + 2 + table.fontSize + j * table.lineHeight, value, table.fontSize, bold);
        });
        x += column.width;
      });
      y += height;
    };
    row(table.columns.map(c => wrapDrawingText(c.label, c.width - 4, table.fontSize)), table.headerHeight, true, (sheet.id.startsWith("MS-") || sheet.id.startsWith("LC-")) ? "manufacturing-schedule:header" : undefined);
    for (const fragment of table.rows) row(fragment.cells, fragment.height, false, (sheet.id.startsWith("MS-") || sheet.id.startsWith("LC-")) ? fragment.bomId : undefined);
    sheetSourceId = undefined;
    sheetRole = "title-block";
  }
  out.push(...plotDrawingAnnotations(sheet.annotationModel ?? document.drawingAnnotations, sheet));
  const sheetNotes = sheet.annotations.flatMap(note => wrapDrawingText(note, sheet.widthMm - 26, PRESENTATION.sheetNoteSize));
  const noteStart = Math.min(regions.notesY, regions.title.y - 3 - (sheetNotes.length - 1) * PRESENTATION.notePitch);
  sheetNotes.forEach((note, i) => text(13, noteStart + i * PRESENTATION.notePitch, note, PRESENTATION.sheetNoteSize));
  out.push(...plotManufacturingTitleBlock(document, sheet));
  const dimensionIds = new Set(sheet.viewports.flatMap(v => v.dimensions.map(d => d.id)));
  const dimensionLabels = out.filter(e => e.kind === "text" && e.sourceId && dimensionIds.has(e.sourceId));
  return stylePlot(clearDimensionExtensions(out, dimensionLabels), resolveDrawingStyle(document.profile));
}
