"use client";
import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./model-tools.css";
/** Non-modal controls travel with the one live viewer into any inspection surface. */
export default function ModelToolsPanel({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}) {
  const [height,setHeight]=useState(260),[collapsed,setCollapsed]=useState(false),drag=useRef<{y:number;height:number}|null>(null);
  const size=(value:number)=>{setCollapsed(false);setHeight(Math.max(130,Math.min(420,value)));};
  return <aside hidden={!open} id="live-model-tools" aria-label="Model tools" onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();event.stopPropagation();onClose();}}} className={`live-model-tools ${collapsed?"tools-collapsed":""}`} style={{"--model-tools-height":`${height}px`} as CSSProperties}>
    <div role="separator" tabIndex={0} aria-label="Resize model tools" aria-orientation="horizontal" aria-valuemin={130} aria-valuemax={420} aria-valuenow={height} onKeyDown={e=>{const n=e.key==="ArrowUp"?height+20:e.key==="ArrowDown"?height-20:e.key==="Home"?130:e.key==="End"?420:null;if(n!==null){e.preventDefault();size(n);}}} onPointerDown={e=>{e.preventDefault();drag.current={y:e.clientY,height};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(drag.current)size(drag.current.height+drag.current.y-e.clientY);}} onPointerUp={e=>{drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;}} />
    <header><strong>Model tools</strong><div><button type="button" aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>{collapsed?"Expand controls":"Collapse controls"}</button><button type="button" aria-label="Close model tools" onClick={onClose}>Close</button></div></header>
    <div className="live-model-tools-body" hidden={collapsed}>{children}</div>
  </aside>;
}
