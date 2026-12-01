"use client";
import type { AppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import AppliedDimensions from "./AppliedDimensions";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import { unifiedInspection } from "./unifiedWorkspace";
import { useMemo } from "react";
import WorkspaceIcon from "./WorkspaceIcon";
export default function UnifiedInspector({applied,source,properties,activeId,onNavigate}:{applied?:AppliedManufacturingProjection;source:FurnitureResult;properties:PanelManufacturingDocument|null;activeId:string|null;onNavigate:(request:PanelNavigationRequest)=>void}) {
  const {review,groups,schedule}=useMemo(()=>unifiedInspection(source,properties,applied),[source,properties,applied]);
  const occurrence=schedule.flatMap(g=>g.roles.flatMap(r=>r.occurrences)).find(o=>o.row.componentId===activeId),panel=source.components.filter(p=>p.kind==="panel").find(p=>p.id===activeId);
  const role=groups.flatMap(g=>g.roles).find(r=>r.componentIds.includes(activeId??""));
  return <aside className="unified-inspector" aria-label="Selected physical panel" data-inspector-panel={panel?.id??""}>
    <header className="context-inspector-heading"><WorkspaceIcon name="inspector"/><div><h2>Component inspector</h2><p>Applied project values · never pending drafts</p></div></header>
    {panel?<><h3>{panelLabel(source,panel.id)}</h3><p>{role?.label??"Physical occurrence"} · quantity {panel.quantity}</p><dl><dt>Nominal model dimensions · X × Y × Z</dt><dd>{panel.dimensions.x} × {panel.dimensions.y} × {panel.dimensions.z} mm</dd><dt>Nominal geometry · L × W × T</dt><dd>{occurrence?.nominal??"Current manufacturing binding unavailable"}</dd><dt>Board / pinned reference</dt><dd>{occurrence?.material??"Review source and applied binding"}</dd><dt>Physical grain</dt><dd>{occurrence?.grain??"Current specification unavailable"}</dd><dt>Edges · face A at 0°</dt><dd>{occurrence?.edges??"Current specification unavailable"}</dd><dt>Finish</dt><dd>{occurrence?.finish??"Current specification unavailable"}</dd></dl>
    <AppliedDimensions occurrence={applied?.occurrences.find(o=>o.occurrenceId===panel.id)}/><p className="unified-warning">{review.current?`${review.issues.filter(i=>i.componentIds.includes(panel.id)).length} review items affect this panel. No manufacturing approval.`:"Source changed — earlier applied values require review."}</p>
    <div className="unified-edit-links">{review.current&&(["material","edge","grain","face","finish"] as const).map(category=>{const target:PanelNavigationRequest["target"]={category,...(category==="edge"?{edge:"u-min" as const}:category==="face"||category==="finish"?{face:"a" as const}:{})};return <button key={category} type="button" onClick={()=>onNavigate({...review.proof,componentId:panel.id,target})}>Edit {category}{category==="edge"?" · E1":category==="face"||category==="finish"?" · A":""}</button>;})}<button type="button" onClick={()=>onNavigate({...review.proof,target:{category:"general"}})}>Review project source</button></div>
    <details><summary>Physical identity & source</summary><p className="engineering-identifier">{panel.id}</p><TechnicalReference label="Engineering revision" value={source.specificationRevision} />{occurrence&&<p className="engineering-identifier">BOM: {occurrence.row.sourceBomId}</p>}{occurrence && <TechnicalReference label="Manufacturing variant" value={occurrence.row.variantId} />}</details></>:<p>Choose an exact physical panel in the model, tree or BOM.</p>}
    <p className="unified-muted">Applied calculations are unverified; nominal geometry is distinct from calculated blanks. Populated catalogue records do not confer approval.</p>
  </aside>;
}
