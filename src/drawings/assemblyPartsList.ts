import { itemReferenceText } from "./annotationItems";
import type { AnyDrawingAnnotationModel, PlacedAssemblyPartsList, Rect } from "./types";
import { drawingRegion, wrapDrawingText } from "./layout";

/** A presentation of validated item references, not a second BOM. Font size is fixed
 * at 2.5 paper mm; overflow moves/splits tables instead of shrinking lettering. */
export function paginateAssemblyPartsList(model: AnyDrawingAnnotationModel, width: number, availableHeight: number): PlacedAssemblyPartsList[] {
  const columns = [{ label: "Item", width: 16 }, { label: "Description", width: (width - 30) * 0.56 }, { label: "Qty", width: 14 }, { label: model.groupingPolicy === "assembly-scope-v1" ? "BOM / size / material" : "Material ID", width: (width - 30) * 0.44 }];
  const fontSize = 2.5, lineHeight = 3.2, titleHeight = 7, headerHeight = 11;
  const maxLines = Math.floor((availableHeight - titleHeight - headerHeight - 4) / lineHeight);
  if (maxLines < 2) throw new Error("Assembly parts list cannot fit readable text on this sheet.");
  const pages: PlacedAssemblyPartsList[] = [];
  let rows: PlacedAssemblyPartsList["rows"] = [], height = titleHeight + headerHeight;
  const flush = () => {
    if (rows.length) pages.push({ annotationId: model.partsList.id, frame: { x: 10, y: 23, width, height }, columns, rows, fontSize, lineHeight, titleHeight, headerHeight });
    rows = []; height = titleHeight + headerHeight;
  };
  for (const key of model.partsList.itemKeys) {
    const item = model.items.find(i => i.key === key)!;
    const cells = [item.label, item.description, String(item.quantity), itemReferenceText(item)].map((value, i) => wrapDrawingText(value, columns[i].width - 4, fontSize));
    const count = Math.max(...cells.map(cell => cell.length));
    for (let start = 0; start < count; start += maxLines) {
      const fragment = cells.map(cell => cell.slice(start, start + maxLines));
      if (start) fragment[0] = [item.label, "..."];
      const rowHeight = Math.max(2, ...fragment.map(cell => cell.length)) * lineHeight + 4;
      if (height + rowHeight > availableHeight) flush();
      rows.push({ itemKey: item.key, continuation: start > 0, cells: fragment, height: rowHeight }); height += rowHeight;
    }
  }
  flush(); return pages;
}

export function planAssemblyPartsList(model: AnyDrawingAnnotationModel, page: { width: number; height: number }, enabled: boolean, hasGA: boolean, gaSlot?: Rect | null) {
  if (enabled && !hasGA) model.diagnostics.push({ code: "assembly-views-hidden", annotationId: model.partsList.id, componentIds: [], message: "Assembly parts list is not printed because assembly views are hidden; all item links remain internal." });
  if (!enabled || !hasGA) return { viewWidth: page.width, onGA: undefined, continuations: [] as PlacedAssemblyPartsList[] };
  if (gaSlot !== undefined) {
    if (gaSlot && gaSlot.width >= 110 && gaSlot.height >= 50) {
      const tables = paginateAssemblyPartsList(model, gaSlot.width, gaSlot.height);
      if (tables.length === 1) {
        tables[0].frame.x = gaSlot.x; tables[0].frame.y = gaSlot.y;
        return { viewWidth: page.width, onGA: tables[0], continuations: [] as PlacedAssemblyPartsList[] };
      }
    }
    model.diagnostics.push({ code: "parts-list-moved", annotationId: model.partsList.id, componentIds: [], message: "Assembly parts list moved to adjacent AP sheets to preserve the primary view, readable text and clear supporting views." });
    return { viewWidth: page.width, onGA: undefined, continuations: paginateAssemblyPartsList(model, page.width - 20, page.height - 85) };
  }
  // Reserve a top-corner band before laying out any principal views. A list
  // which consumes most of the body continues at full readable size on AP.
  const body = drawingRegion(page), tableWidth = Math.min(154, body.width * 0.44);
  // Two supporting rows must retain their fixed dimension/heading/balloon
  // envelopes, even at the smallest geometry scale. Otherwise use AP pages.
  const supportEnvelope = 2 * (25 + 16 + 7 + 13);
  const cornerHeight = Math.min(body.height * 0.55, body.height - supportEnvelope);
  const compact = cornerHeight >= 40 ? paginateAssemblyPartsList(model, tableWidth, cornerHeight) : [];
  if (compact.length === 1) {
    compact[0].frame.x = body.x + body.width - tableWidth;
    compact[0].frame.y = body.y;
    return { viewWidth: page.width, onGA: compact[0], continuations: [] as PlacedAssemblyPartsList[] };
  }
  model.diagnostics.push({ code: "parts-list-moved", annotationId: model.partsList.id, componentIds: [], message: "Assembly parts list continues on adjacent AP sheets; a top-corner list would leave insufficient readable drawing space." });
  return { viewWidth: page.width, onGA: undefined, continuations: paginateAssemblyPartsList(model, body.width, body.height) };
}
