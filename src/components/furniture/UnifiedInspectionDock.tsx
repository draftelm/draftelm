"use client";
import type { AppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import AppliedDimensions from "./AppliedDimensions";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { PanelSelection } from "./viewerGeometry";
import type { CSSProperties, Ref } from "react";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import ManufacturingSchedule from "./ManufacturingSchedule";
import FullInspection from "./FullInspection";
import ProcessIssues from "./ProcessIssues";
import type { ProcessIssueContext } from "./ProcessIssues";
import WorkspaceTabs from "./WorkspaceTabs";
import { dockHeight, unifiedInspection } from "./unifiedWorkspace";
import type { InspectionTab } from "./FullInspection";

export interface InspectionHandle { open: (tab?: InspectionTab) => void }

export default function UnifiedInspectionDock({applied,processContext,onPanelDrawing,ref,selectionEvent,source,properties,activeId,syntheticExample,onSelect,onNavigate}:{applied?:AppliedManufacturingProjection;processContext?:ProcessIssueContext;onPanelDrawing?: (id:string,resume:()=>void)=>void; ref?:Ref<InspectionHandle>;selectionEvent?: PanelSelection;source:FurnitureResult;properties:PanelManufacturingDocument|null;activeId:string|null;syntheticExample:boolean;onSelect:(ids:string[])=>void;onNavigate:(request:PanelNavigationRequest)=>void}) {
  const [tab,setTab]=useState<"bom"|"schedule"|"issues">("bom"),[full,setFull]=useState(false),[expanded,setExpanded]=useState(false),[height,setHeight]=useState(190),[maximised,setMaximised]=useState(false);
  useImperativeHandle(ref, () => ({open: requestedTab => { if (requestedTab) setTab(requestedTab); setFull(true); }}), []);
  const {groups,schedule,review}=useMemo(()=>unifiedInspection(source,properties,applied),[source,properties,applied]);
  const body=useRef<HTMLDivElement>(null),drag=useRef<{y:number;height:number}|null>(null);
  useEffect(()=>{
    if(!activeId||tab!=="bom"||!expanded)return;
    const row=Array.from(body.current?.querySelectorAll<HTMLElement>("[data-dock-panel]")??[]).find(r=>r.dataset.dockPanel===activeId);
    if(!row||!body.current)return;
    let parent=row.parentElement;while(parent&&parent!==body.current){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement;}
    const bounds=row.getBoundingClientRect(),container=body.current.getBoundingClientRect();
    if(bounds.top<container.top||bounds.bottom>container.bottom)body.current.scrollTop+=bounds.top-container.top-12;
  },[activeId,tab,expanded,source,selectionEvent]);
  return <><section aria-label="Live inspection dock" className={`unified-dock ${!expanded?"dock-collapsed":""} ${maximised?"dock-maximised":""}`} style={{"--dock-height":`${expanded?height:46}px`} as CSSProperties}>
    <div role="separator" aria-label="Resize inspection dock" aria-orientation="horizontal" aria-valuemin={160} aria-valuemax={520} aria-valuenow={height} aria-controls="unified-dock-body" tabIndex={0} className="unified-dock-resize"
      onKeyDown={e=>{const next=e.key==="ArrowUp"?height+20:e.key==="ArrowDown"?height-20:e.key==="Home"?160:e.key==="End"?520:null;if(next===null)return;e.preventDefault();setMaximised(false);setExpanded(true);setHeight(dockHeight(next));}}
      onPointerDown={e=>{drag.current={y:e.clientY,height};e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{if(!drag.current)return;setMaximised(false);setExpanded(true);setHeight(dockHeight(drag.current.height+drag.current.y-e.clientY));}}
      onPointerUp={e=>{drag.current=null;e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;}} />
    <header className="unified-dock-toolbar"><WorkspaceTabs compact id="unified-dock" label="Inspection dock views" value={tab} onChange={value=>{setTab(value);setExpanded(true);}} items={[{id:"bom",label:"BOM"},{id:"schedule",label:"Schedule"},{id:"issues",label:"Issues"}]} /><div><button type="button" onClick={()=>setFull(true)}>Open full inspection</button><button type="button" aria-expanded={expanded} aria-controls="unified-dock-body" onClick={()=>setExpanded(!expanded)}>{expanded?"Collapse dock":"Open dock"}</button><button type="button" className="dock-maximise-button" onClick={()=>{setExpanded(true);setMaximised(!maximised);}}>{maximised?"Restore dock":"Maximise dock"}</button></div></header>
    <div id="unified-dock-body" ref={body} hidden={!expanded} className="unified-dock-body">
      <div role="tabpanel" id="unified-dock-panel-bom" aria-labelledby="unified-dock-tab-bom" hidden={tab!=="bom"}>
      <p className="unified-muted">{source.components.filter(p=>p.kind==="panel").length} physical panels · {applied?.variants.length??"unresolved"} manufacturing variants · nominal geometry (mm), expand manufacturing dimensions for applied finished, prepared and calculated blank stages. Expand groups to choose exact occurrences; summaries do not imply interchangeability.</p>
      {groups.map(group=><details key={group.id} open className="unified-bom-group" data-dock-group={group.id}><summary>{group.label} · {group.quantity} panels</summary>{group.roles.map(role=><details key={role.id} open><summary>{role.label} · {role.quantity} physical panels</summary><ul>{role.componentIds.map(id=>{
        const line=source.bom.find(l=>l.kind==="panel"&&l.componentIds.includes(id)),panel=source.components.find(p=>p.id===id),o=schedule.flatMap(g=>g.roles.flatMap(r=>r.occurrences)).find(o=>o.row.componentId===id);
        return <li key={id} data-dock-panel={id} data-variant={o?.row.variantId} className={activeId===id?"unified-selected":""}><button type="button" aria-pressed={activeId===id} aria-label={`Inspect ${panelLabel(source,id)}`} onClick={()=>onSelect([id])}><span>{panelLabel(source,id)}</span><span>Qty {panel?.quantity} · {line?.cutSize?`${line.cutSize.length} × ${line.cutSize.width} × ${line.cutSize.thickness} mm`:"Nominal size unavailable"}</span></button><details><summary>Occurrence / BOM / applied variant</summary><p>Occurrence: <span className="engineering-identifier">{id}</span></p><p>Source BOM: <span className="engineering-identifier">{line?.id}</span></p>{o && <details><summary>Technical source details</summary><TechnicalReference label="Manufacturing variant" value={o.row.variantId} /></details>}<p>{o?.material??"Current applied material unavailable"}</p><AppliedDimensions occurrence={o?.row.manufacturingDimensions}/></details></li>;
      })}</ul></details>)}</details>)}
      {!source.geometryValid&&<p>BOM withheld until the engineering inputs validate.</p>}
      <details><summary>Unverified hardware allowances · excluded from approved purchasing</summary><ul>{source.bom.filter(l=>l.kind==="hardware").map(l=><li key={l.id}>{l.partNames.join(" / ")} · {l.quantity} unverified allowance · approved purchasing quantity 0</li>)}</ul></details>
      <p className="unified-muted">{review.current?"Applied variants remain distinct; all physical identities and quantities are retained.":"Applied manufacturing data is stale or unavailable. Current nominal geometry is separate from those earlier specifications."}</p>
      </div>
      <div role="tabpanel" id="unified-dock-panel-schedule" aria-labelledby="unified-dock-tab-schedule" hidden={tab!=="schedule"}><ManufacturingSchedule applied={applied} properties={properties} source={source} syntheticExample={syntheticExample} activeId={activeId} onNavigate={onNavigate}/></div>
      <div role="tabpanel" id="unified-dock-panel-issues" aria-labelledby="unified-dock-tab-issues" hidden={tab!=="issues"}>{tab==="issues"&&properties&&processContext&&<ProcessIssues applied={applied} source={source} document={properties} context={processContext}/>}<ManufacturingSchedule applied={applied} view="issues" properties={properties} source={source} syntheticExample={syntheticExample} activeId={activeId} onNavigate={onNavigate}/></div>
    </div>
  </section><FullInspection applied={applied} processContext={processContext} onPanelDrawing={onPanelDrawing ? (id,resume)=>onPanelDrawing(id,()=>{resume();setFull(true);}) : undefined} selectionEvent={selectionEvent} open={full} tab={tab} onTab={setTab} onClose={()=>setFull(false)} source={source} properties={properties} activeId={activeId} syntheticExample={syntheticExample} onSelect={onSelect} onNavigate={onNavigate} /></>;
}
