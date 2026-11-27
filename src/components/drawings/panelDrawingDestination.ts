import type { DrawingDocument, DrawingSheet } from "../../drawings";

export type PanelDrawingDestination =
  | { kind: "individual" | "grouped"; sheet: DrawingSheet; componentIds: string[] }
  | { kind: "unavailable"; reason: string };

/** Navigation only: an assembly reference is not an individual part drawing. */
export function panelDrawingDestination(document: DrawingDocument | null, componentId: string, sourceRevision: string): PanelDrawingDestination {
  if (!document || document.specificationRevision !== sourceRevision) return { kind: "unavailable", reason: "A current drawing package is unavailable. Review the source and applied specification first." };
  const individual = document.sheets.find(s => s.manufacturingComponentId === componentId && s.viewports.some(v => v.manufacturingComponentId === componentId));
  if (individual) return { kind: "individual", sheet: individual, componentIds: [componentId] };
  for (const sheet of document.sheets) {
    const view = sheet.viewports.find(v => v.projection === "panel-face" && !v.manufacturingComponentId && v.references.some(r => r.componentId === componentId));
    if (view) {
      const componentIds = [...new Set(view.references.map(r => r.componentId))];
      return { kind: componentIds.length === 1 ? "individual" : "grouped", sheet, componentIds };
    }
  }
  return { kind: "unavailable", reason: "This package has no individual or grouped part drawing referencing the requested physical panel. Choose a package with component drawings, or explicitly open the general assembly." };
}
