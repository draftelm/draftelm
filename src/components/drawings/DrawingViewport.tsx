"use client";
import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
import type { DrawingDocument, DrawingSheet } from "../../drawings";
import type { ReactElement } from "react";
import type { CustomerDrawingDocumentV1, CustomerSheet } from "../../drawings/customer/types";
import SheetPreview from "./SheetPreview";
import { fitDrawing, limitPan, resizeDrawing, SCREEN_PX_PER_MM, zoomDrawing } from "./drawingView";
import type { DrawingView, FitMode, ViewSize } from "./drawingView";
import "./drawing-viewer.css";

const VectorSheet = memo(SheetPreview);
type ViewerState = { fit: FitMode | null; view: DrawingView; size: ViewSize };
const initial: ViewerState = { fit: "page", view: { scale: 1, offset: { x: 0, y: 0 } }, size: { width: 1, height: 1 } };
/** Actual vector SVG, with a screen-only transform. Source documents stay immutable. */
type Props = { document: DrawingDocument; sheet: DrawingSheet; renderSheet?: never } | { document: CustomerDrawingDocumentV1; sheet: CustomerSheet; renderSheet: ReactElement };
export default function DrawingViewport(props: Props) {
  const {document,sheet}=props;
  const zoomId=useId();
  const host = useRef<HTMLDivElement>(null), drag = useRef<{ pointer: number; x: number; y: number; view: DrawingView } | null>(null);
  const [state, setState] = useState<ViewerState>(initial), [panning, setPanning] = useState(false);
  const [seen, setSeen] = useState({ document, sheet: sheet.id });
  if (seen.document !== document || seen.sheet !== sheet.id) { setSeen({ document, sheet: sheet.id }); setState({ ...initial, size: state.size }); }
  const page = useMemo(()=>({ width: sheet.widthMm * SCREEN_PX_PER_MM, height: sheet.heightMm * SCREEN_PX_PER_MM }),[sheet.widthMm,sheet.heightMm]);
  const view = state.fit ? fitDrawing(state.size, page, state.fit) : state.view;
  const live = useRef({ view, page, size: state.size });
  useEffect(() => { live.current = { view, page, size: state.size }; }, [view, page, state.size]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const size = { width: element.clientWidth, height: element.clientHeight };
      if (!size.width || !size.height) return;
      setState(previous => previous.size.width === size.width && previous.size.height === size.height ? previous : { ...previous, size, view: previous.fit ? previous.view : resizeDrawing(previous.view, previous.size, size, live.current.page) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const { view, page, size } = live.current, rect = element.getBoundingClientRect();
      if (event.shiftKey || (!event.ctrlKey && Math.abs(event.deltaX) > Math.abs(event.deltaY))) {
        const offset = limitPan({ x: view.offset.x - (event.shiftKey ? event.deltaY : event.deltaX), y: view.offset.y - (event.shiftKey ? 0 : event.deltaY) }, size, page, view.scale);
        setState({ size, fit: null, view: { ...view, offset } });
      } else {
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1);
        setState({ size, fit: null, view: zoomDrawing(view, view.scale * Math.exp(Math.max(-1, Math.min(1, -delta * 0.002))), { x: event.clientX - rect.left, y: event.clientY - rect.top }, size, page) });
      }
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, []);
  const fit = (mode: FitMode) => { drag.current = null; setPanning(false); setState(previous => ({ ...previous, fit: mode })); };
  const zoom = (scale: number) => setState(previous => ({ size: previous.size, fit: null, view: zoomDrawing(live.current.view, scale, { x: previous.size.width / 2, y: previous.size.height / 2 }, previous.size, page) }));
  const percent = Math.round(view.scale * 100), choices = [...new Set([25,50,75,100,125,150,200,300,400,...(percent>=25&&percent<=400?[percent]:[])])].sort((a,b)=>a-b);
  return <div className="vector-drawing-viewer">
    <div className="vector-view-toolbar" role="toolbar" aria-label="Drawing view controls">
      <button type="button" aria-label="Zoom out drawing" disabled={view.scale <= 0.25} onClick={()=>zoom(view.scale / 1.2)}>−</button>
      <label className="sr-only" htmlFor={zoomId}>Drawing zoom</label><select id={zoomId} aria-label="Drawing zoom" value={state.fit === "page" ? "0" : state.fit === "width" ? "width" : String(percent)} onChange={e=>e.target.value === "0" ? fit("page") : e.target.value === "width" ? fit("width") : zoom(Number(e.target.value)/100)}><option value="0">Fit page · {state.fit === "page" ? percent+"%" : "auto"}</option><option value="width">Fit width</option>{choices.map(n=><option key={n} value={n}>{n}%</option>)}</select>
      <button type="button" aria-label="Zoom in drawing" disabled={view.scale >= 4} onClick={()=>zoom(view.scale * 1.2)}>+</button>
      <button type="button" aria-pressed={state.fit === "page"} onClick={()=>fit("page")}>Fit page</button><button type="button" aria-pressed={state.fit === "width"} onClick={()=>fit("width")}>Fit width</button><button type="button" title="100% = 96 CSS pixels per inch of paper; screen display only" onClick={()=>zoom(1)}>100%</button><button type="button" onClick={()=>fit("page")}>Reset view</button>
      <details className="vector-view-help"><summary>View help</summary><p>Drag to pan. Wheel to zoom near the pointer; Shift + wheel pans. Focus the drawing and use arrows to pan, + / − to zoom, F to fit page, W to fit width, 0 for 100%, R to reset. Manual zoom: 25–400%. Auto fit may be smaller. At 100%, 1 mm of paper uses {SCREEN_PX_PER_MM.toFixed(3)} CSS pixels (96 px/in); this is not a physical screen calibration or PDF print scale. Every sheet or source change resets to Fit page.</p></details>
    </div>
    <div ref={host} role="region" aria-label="Interactive vector drawing" tabIndex={0} className={`vector-drawing-stage ${panning ? "is-panning" : ""}`} data-view-fit={state.fit ?? "manual"} data-view-scale={view.scale} data-view-x={view.offset.x} data-view-y={view.offset.y} data-view-sheet={sheet.id}
      onPointerDown={event=>{if(event.button !== 0)return;event.preventDefault();event.currentTarget.focus();event.currentTarget.setPointerCapture(event.pointerId);drag.current={pointer:event.pointerId,x:event.clientX,y:event.clientY,view};setPanning(true);}}
      onPointerMove={event=>{const start=drag.current;if(!start||event.pointerId!==start.pointer)return;setState({ size: state.size, fit: null, view: { scale:start.view.scale,offset:limitPan({x:start.view.offset.x+event.clientX-start.x,y:start.view.offset.y+event.clientY-start.y},state.size,page,start.view.scale) } });}}
      onPointerUp={event=>{if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);drag.current=null;setPanning(false);}}
      onPointerCancel={()=>{drag.current=null;setPanning(false);}} onLostPointerCapture={()=>{drag.current=null;setPanning(false);}}
      onKeyDown={event=>{const key=event.key.toLowerCase();if(["+","=","-","_","0","f","w","r","home","arrowleft","arrowright","arrowup","arrowdown"].includes(key))event.preventDefault();else return;if(key==="f"||key==="r"||key==="home")fit("page");else if(key==="w")fit("width");else if(key==="0")zoom(1);else if(key==="+"||key==="=")zoom(view.scale*1.2);else if(key==="-"||key==="_")zoom(view.scale/1.2);else{const step=event.shiftKey?120:40;setState({size:state.size,fit:null,view:{...view,offset:limitPan({x:view.offset.x+(key==="arrowleft"?step:key==="arrowright"?-step:0),y:view.offset.y+(key==="arrowup"?step:key==="arrowdown"?-step:0)},state.size,page,view.scale)}});}}}>
      <div className="vector-drawing-paper" style={{width:page.width,height:page.height,transform:`translate(${view.offset.x}px, ${view.offset.y}px) scale(${view.scale})`}}>{props.renderSheet!==undefined?props.renderSheet:<VectorSheet document={props.document} sheet={props.sheet} />}</div>
    </div>
    <p className="vector-view-status" role="status">{percent}% · {sheet.format} · {sheet.widthMm} × {sheet.heightMm} mm paper · viewer zoom does not change printed scale</p>
  </div>;
}
