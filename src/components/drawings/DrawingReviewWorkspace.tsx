"use client";
import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import "./drawing-viewer.css";

export default function DrawingReviewWorkspace({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) {
  const [model,setModel]=useState<"hidden"|"compact"|"expanded">("hidden"),[width,setWidth]=useState(200),[mobile,setMobile]=useState<"drawing"|"model">("drawing");
  const root=useRef<HTMLDivElement>(null),drag=useRef<{x:number;width:number}|null>(null);
  function resize(value:number){setWidth(Math.max(180,Math.min(Math.min(700,(root.current?.clientWidth??1200)*0.6),value)));}
  return <WorkspaceDialog open={open} className="drawing-review-dialog" title="Drawing review" description="Preliminary · applied project values" onClose={onClose} footer={<>
    {model==="hidden"?<button type="button" onClick={()=>{setModel("compact");setWidth(200);setMobile("model");}}>Inspect in 3D</button>:<>
      <button type="button" className="drawing-mobile-task" onClick={()=>setMobile(mobile==="drawing"?"model":"drawing")}>{mobile==="model"?"Return to drawing":"Show 3D model"}</button>
      <button type="button" className="drawing-model-size-toggle" onClick={()=>{const expanded=model!=="expanded";setModel(expanded?"expanded":"compact");setWidth(expanded?Math.min(700,(root.current?.clientWidth??1400)*0.46):200);setMobile("model");}}>{model==="expanded"?"Compact linked model":"Expand linked model"}</button>
      <button type="button" onClick={()=>{setModel("hidden");setMobile("drawing");}}>Hide 3D model</button>
    </>}
  </>}>
    <div ref={root} className="drawing-review-layout" data-model={model!=="hidden"} data-model-size={model} data-mobile-view={mobile} style={{"--linked-model-width":`${width}px`} as CSSProperties}>
      <div className="drawing-review-document">{children}</div>
      {model!=="hidden"&&<div role="separator" tabIndex={0} className="drawing-model-resize" aria-label="Resize linked model" aria-orientation="vertical" aria-valuemin={180} aria-valuemax={700} aria-valuenow={Math.round(width)} onKeyDown={e=>{const value=e.key==="ArrowLeft"?width+20:e.key==="ArrowRight"?width-20:e.key==="Home"?200:e.key==="End"?(root.current?.clientWidth??1400)*0.46:null;if(value!==null){e.preventDefault();resize(value);}}} onPointerDown={e=>{e.preventDefault();drag.current={x:e.clientX,width};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(drag.current)resize(drag.current.width+drag.current.x-e.clientX);}} onPointerUp={e=>{drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;}} />}
      <RetainedSurface open={open&&model!=="hidden"} selector="#workspace-live-model" className="retained-model drawing-review-model" />
    </div>
  </WorkspaceDialog>;
}
