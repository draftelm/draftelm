/** Screen presentation only. Never used by the drawing plotter, PDF or project file. */
export const SCREEN_PX_PER_MM = 96 / 25.4;
export const MIN_VIEW_ZOOM = 0.25;
export const MAX_VIEW_ZOOM = 4;
export const VIEW_PADDING = 16;
export interface ViewSize { width: number; height: number }
export interface ViewPoint { x: number; y: number }
export interface DrawingView { scale: number; offset: ViewPoint }
export type FitMode = "page" | "width";
export const manualZoom = (scale: number) => Math.max(MIN_VIEW_ZOOM, Math.min(MAX_VIEW_ZOOM, Number.isFinite(scale) ? scale : 1));
export function limitPan(offset: ViewPoint, viewport: ViewSize, page: ViewSize, scale: number): ViewPoint {
  const axis = (value: number, container: number, content: number) => content <= container - VIEW_PADDING * 2 ? (container - content) / 2 : Math.max(container - content - VIEW_PADDING, Math.min(VIEW_PADDING, Number.isFinite(value) ? value : 0));
  return { x: axis(offset.x, viewport.width, page.width * scale), y: axis(offset.y, viewport.height, page.height * scale) };
}
export function fitDrawing(viewport: ViewSize, page: ViewSize, mode: FitMode): DrawingView {
  const width = Math.max(1, viewport.width - VIEW_PADDING * 2) / page.width, height = Math.max(1, viewport.height - VIEW_PADDING * 2) / page.height;
  // Auto fit can go below the manual 25% minimum on small screens / large paper.
  const scale = Math.max(0.01, Math.min(MAX_VIEW_ZOOM, mode === "width" ? width : Math.min(width, height)));
  return { scale, offset: limitPan({ x: (viewport.width - page.width * scale) / 2, y: VIEW_PADDING }, viewport, page, scale) };
}
export function zoomDrawing(view: DrawingView, nextScale: number, anchor: ViewPoint, viewport: ViewSize, page: ViewSize): DrawingView {
  const scale = manualZoom(nextScale), ratio = scale / view.scale;
  return { scale, offset: limitPan({ x: anchor.x - (anchor.x - view.offset.x) * ratio, y: anchor.y - (anchor.y - view.offset.y) * ratio }, viewport, page, scale) };
}
export function resizeDrawing(view: DrawingView, previous: ViewSize, viewport: ViewSize, page: ViewSize): DrawingView {
  return { ...view, offset: limitPan({ x: view.offset.x + (viewport.width - previous.width) / 2, y: view.offset.y + (viewport.height - previous.height) / 2 }, viewport, page, view.scale) };
}
