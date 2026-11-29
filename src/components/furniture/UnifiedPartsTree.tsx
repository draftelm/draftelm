"use client";
import { useMemo, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { manufacturingNavigationGroups } from "../../manufacturing";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import WorkspaceIcon from "./WorkspaceIcon";
const OCCURRENCE_SIDES: Record<string,string> = {left:"Left",right:"Right","box-front":"Front",rear:"Rear"};
export default function UnifiedPartsTree({source, activeId, onSelect}:{source:FurnitureResult;activeId:string|null;onSelect:(ids:string[])=>void}) {
  const [collapsed,setCollapsed]=useState(false);
  const groups=useMemo(()=>source.geometryValid?manufacturingNavigationGroups(source):[],[source]);
  return <section aria-label="Assembly and physical parts" className="unified-parts-tree">
    <div className="unified-section-heading"><h2><WorkspaceIcon name="parts"/>Assembly</h2><button type="button" aria-label={collapsed?"Show parts":"Hide parts"} aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>{collapsed?"Expand":"Collapse"}</button></div>
    <div hidden={collapsed}><p className="unified-muted">Exact occurrences · {source.components.filter(p=>p.kind==="panel").length} panels</p>{groups.map(g=><details key={g.id} open className="unified-tree-group"><summary>{g.label} <span className="tree-quantity">{g.quantity}</span></summary>{g.roles.map(r=>{
      const parts=<ul>{r.componentIds.map(id=><li key={id}><button type="button" data-tree-panel={id} aria-current={activeId===id?"true":undefined} onClick={()=>onSelect([id])}>{panelLabel(source,id)}{OCCURRENCE_SIDES[id.slice(id.lastIndexOf("/")+1)]&&<span className="assembly-part-side"> · {OCCURRENCE_SIDES[id.slice(id.lastIndexOf("/")+1)]}</span>}</button></li>)}</ul>;
      return g.roles.length===1?<div key={r.id} className="assembly-direct-parts">{parts}</div>:<details key={r.id} open><summary>{r.label} <span className="tree-quantity">{r.quantity}</span></summary>{parts}</details>;
    })}</details>)}{!source.geometryValid&&<p>Parts withheld until the Design inputs validate.</p>}</div>
  </section>;
}
