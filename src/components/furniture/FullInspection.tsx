"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { MANUFACTURING_COLUMNS } from "../../manufacturing";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import type { PanelSelection } from "./viewerGeometry";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import { TechnicalPayload, TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { referenceSummary } from "../presentation/engineeringText";
import { unifiedInspection } from "./unifiedWorkspace";
import ManufacturingSchedule from "./ManufacturingSchedule";
import WorkspaceTabs from "./WorkspaceTabs";
export type InspectionTab = "bom" | "schedule" | "issues";
export default function FullInspection({selectionEvent, open, tab, onTab, onClose, source, properties, activeId, syntheticExample, onSelect, onNavigate}: {selectionEvent?:PanelSelection; open:boolean; tab:InspectionTab; onTab:(tab:InspectionTab)=>void; onClose:()=>void; source:FurnitureResult; properties:PanelManufacturingDocument|null; activeId:string|null; syntheticExample:boolean; onSelect:(ids:string[])=>void; onNavigate:(request:PanelNavigationRequest)=>void}) {
  const [search,setSearch]=useState(""),[group,setGroup]=useState("all"),[role,setRole]=useState("all"),[mobile,setMobile]=useState("table");
  const {schedule,review}=useMemo(()=>unifiedInspection(source,properties),[source,properties]);
  const rows=useMemo(()=>schedule.flatMap(g=>g.roles.flatMap(r=>r.occurrences.map(o=>({...o,group:g.id,groupLabel:g.label,role:r.id,roleLabel:r.label})))),[schedule]);
  const shown=rows.filter(o=>(group==="all"||o.group===group)&&(role==="all"||o.role===role)&&[o.label,o.material,o.nominal,o.grain,o.edges,o.finish,o.row.componentId].join(" ").toLowerCase().includes(search.toLowerCase()));
  const scroll=useRef<HTMLDivElement>(null);
  const selectionToken=selectionEvent ?? activeId;
  const [lastSelectionEvent,setLastSelectionEvent]=useState(selectionToken);
  if(lastSelectionEvent!==selectionToken){
    setLastSelectionEvent(selectionToken);
    if(rows.some(o=>o.row.componentId===activeId)&&!shown.some(o=>o.row.componentId===activeId)){setSearch("");setGroup("all");setRole("all");}
  }
  useEffect(()=>{
    if(!open||!activeId)return;
    const row=Array.from(scroll.current?.querySelectorAll<HTMLElement>("[data-inspection-panel]")??[]).find(e=>e.dataset.inspectionPanel===activeId);
    if(row&&scroll.current){const r=row.getBoundingClientRect(),b=scroll.current.getBoundingClientRect();if(r.top<b.top+45||r.bottom>b.bottom)scroll.current.scrollTop+=r.top-b.top-48;}
  },[open,activeId,selectionEvent,tab,shown]);
  return <WorkspaceDialog open={open} title="Full manufacturing inspection" description="Applied specifications · nominal blanks · Preliminary / not approved for manufacture" onClose={onClose}>
    <div className="inspection-layout" data-mobile-view={mobile}>
      <div className="inspection-mobile-views" role="group" aria-label="Inspection mobile view"><button type="button" aria-pressed={mobile==="table"} onClick={()=>setMobile("table")}>Table & issues</button><button type="button" aria-pressed={mobile==="model"} onClick={()=>setMobile("model")}>Live 3D model</button></div>
      <div className="inspection-data">
        <WorkspaceTabs compact panelId="full-inspection-content" id="full-inspection" label="Full inspection views" value={tab} onChange={onTab} items={[{id:"bom",label:"BOM"},{id:"schedule",label:"Schedule"},{id:"issues",label:"Issues"}]} />
        {<><div className="inspection-filters"><label>Search physical parts<input aria-label="Search full inspection" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Part, product or dimension" /></label><label>Group<select aria-label="Full inspection group" value={group} onChange={e=>{setGroup(e.target.value);setRole("all");}}><option value="all">All groups</option>{schedule.map(g=><option key={g.id} value={g.id}>{g.label} · {g.quantity}</option>)}</select></label><label>Role<select aria-label="Full inspection role" value={role} onChange={e=>setRole(e.target.value)}><option value="all">All roles</option>{schedule.filter(g=>group==="all"||g.id===group).flatMap(g=>g.roles).map(r=><option key={r.id} value={r.id}>{r.label} · {r.quantity}</option>)}</select></label></div><p role="status">{shown.length} of {rows.length} physical occurrences · quantities and variant identities retained. Group membership does not establish interchangeability.</p></>}
        <div className="inspection-scroll" ref={scroll} role="tabpanel" id="full-inspection-content" aria-labelledby={`full-inspection-tab-${tab}`} tabIndex={0}>
          {tab==="issues"?<ManufacturingSchedule view="issues" query={search} filterIds={shown.map(o=>o.row.componentId)} source={source} properties={properties} activeId={activeId} syntheticExample={syntheticExample} onNavigate={request=>{onClose();onNavigate(request);}} />: <>
          {!review.current&&<p className="p-4">Applied data is stale or unavailable. Review source bindings before using a current manufacturing schedule.</p>}
          {!shown.length&&<p className="p-4">No matching physical occurrences. Change the search or filters.</p>}
          <table className="inspection-table"><caption className="sr-only">{tab==="bom"?"Exact physical BOM occurrences":"Complete applied manufacturing schedule"}</caption><thead><tr><th scope="col">Physical occurrence</th>{tab==="schedule"?MANUFACTURING_COLUMNS.map(label=><th scope="col" key={label}>{label}</th>):<><th scope="col">Qty / nominal L × W × T</th><th scope="col">Applied material & variant</th><th scope="col">Grain / edges / finish</th></>}</tr></thead><tbody>{shown.map(o=><tr key={o.row.componentId} data-inspection-panel={o.row.componentId} aria-selected={activeId===o.row.componentId}>
            <td><button type="button" aria-pressed={activeId===o.row.componentId} aria-label={`Inspect ${o.label}`} onClick={()=>onSelect([o.row.componentId])}>{o.label}</button><small>{o.groupLabel} / {o.roleLabel}</small><details><summary>Identity & source</summary><TechnicalReference label="Physical occurrence" value={o.row.componentId}/><TechnicalReference label="Source BOM" value={o.row.sourceBomId}/><TechnicalReference label="Manufacturing variant" value={o.row.variantId} /><TechnicalPayload value={properties?.panels.find(p=>p.componentId===o.row.componentId)} /></details></td>
            {tab==="schedule"?o.row.cells.map((cell,i)=><td key={i} data-full-schedule-field={MANUFACTURING_COLUMNS[i]}>{i===1?o.label:referenceSummary(cell)}</td>):<><td>{o.row.quantity}<small>{o.nominal}</small></td><td>{o.material}<small>{referenceSummary(o.row.variantId)}</small></td><td>{o.grain}<small>{o.edges}</small><small>{o.finish}</small></td></>}
          </tr>)}</tbody></table>
          <details className="p-4"><summary>Unverified hardware · excluded from approved purchasing</summary>{source.bom.filter(l=>l.kind==="hardware").map(l=><p key={l.id}>{l.partNames.join(" / ")} · {l.quantity} unverified allowance · approved purchasing quantity 0</p>)}</details></>}
        </div>
      </div>
      <RetainedSurface open={open} selector="#workspace-live-model" className="retained-model" />
    </div>
  </WorkspaceDialog>;
}
