"use client";
import { useMemo, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { manufacturingNavigationGroups } from "../../manufacturing";
import { panelLabel } from "../../manufacturing/schedulePresentation";
export default function UnifiedPartsTree({source, activeId, onSelect}:{source:FurnitureResult;activeId:string|null;onSelect:(ids:string[])=>void}) {
  const [collapsed,setCollapsed]=useState(false);
  const groups=useMemo(()=>source.geometryValid?manufacturingNavigationGroups(source):[],[source]);
  return <section aria-label="Assembly and physical parts" className="unified-parts-tree">
    <div className="unified-section-heading"><h2>Assembly</h2><button type="button" aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>{collapsed?"Show parts":"Hide parts"}</button></div>
    <div hidden={collapsed}><p className="unified-muted">Exact occurrences · {source.components.filter(p=>p.kind==="panel").length} panels</p>{groups.map(g=><details key={g.id} open className="unified-tree-group"><summary>{g.label} · {g.quantity}</summary>{g.roles.map(r=><details key={r.id} open><summary>{r.label} · {r.quantity}</summary><ul>{r.componentIds.map(id=><li key={id}><button type="button" data-tree-panel={id} aria-current={activeId===id?"true":undefined} onClick={()=>onSelect([id])}>{panelLabel(source,id)}</button></li>)}</ul></details>)}</details>)}{!source.geometryValid&&<p>Parts withheld until the Design inputs validate.</p>}</div>
  </section>;
}
