"use client";
import type { AppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import AppliedDimensions from "./AppliedDimensions";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { MANUFACTURING_COLUMNS } from "../../manufacturing";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import type { PanelSelection } from "./viewerGeometry";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import InspectionOccurrence from "./InspectionOccurrence";
import ProcessIssues from "./ProcessIssues";
import type { ProcessIssueContext } from "./ProcessIssues";
import { inspectorPanelName } from "./InspectorCategories";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { referenceSummary } from "../presentation/engineeringText";
import { unifiedInspection } from "./unifiedWorkspace";
import ManufacturingSchedule from "./ManufacturingSchedule";
import WorkspaceTabs from "./WorkspaceTabs";
export type InspectionTab = "bom" | "schedule" | "issues";
export default function FullInspection({applied,processContext,onPanelDrawing,selectionEvent, open, tab, onTab, onClose, source, properties, activeId, syntheticExample, onSelect, onNavigate}: {applied?:AppliedManufacturingProjection;processContext?:ProcessIssueContext;onPanelDrawing?: (id:string,resume:()=>void)=>void; selectionEvent?:PanelSelection; open:boolean; tab:InspectionTab; onTab:(tab:InspectionTab)=>void; onClose:()=>void; source:FurnitureResult; properties:PanelManufacturingDocument|null; activeId:string|null; syntheticExample:boolean; onSelect:(ids:string[])=>void; onNavigate:(request:PanelNavigationRequest)=>void}) {
  const [detail,setDetail]=useState(false),[modelShown,setModelShown]=useState(true),[filtersShown,setFiltersShown]=useState(false);
  const [search,setSearch]=useState(""),[group,setGroup]=useState("all"),[role,setRole]=useState("all"),[mobile,setMobile]=useState("table");
  const {schedule,review}=useMemo(()=>unifiedInspection(source,properties,applied),[source,properties,applied]);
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
    if(!open||!activeId||detail)return;
    const row=Array.from(scroll.current?.querySelectorAll<HTMLElement>("[data-inspection-panel]")??[]).find(e=>e.dataset.inspectionPanel===activeId);
    if(row&&scroll.current){const r=row.getBoundingClientRect(),b=scroll.current.getBoundingClientRect();if(r.top<b.top+45||r.bottom>b.bottom)scroll.current.scrollTop+=r.top-b.top-48;}
  },[open,activeId,selectionEvent,tab,shown,detail]);
  const occurrence=rows.find(o=>o.row.componentId===activeId);
  const purpose=tab==="bom"?"Components, quantities, material and variant summaries. Group membership is not interchangeability.":tab==="schedule"?"Actual applied specifications · all ten existing fields · nominal mm, not verified cuts.":"Engineering blockers, missing specifications, provisional sources and informational notes.";
  return <WorkspaceDialog open={open} title="Full manufacturing inspection" description="Applied specifications · nominal geometry · Preliminary / not approved for manufacture" onClose={onClose}>
    <div className="inspection-layout" data-mobile-view={mobile} data-model-visible={modelShown}>
      <div className="inspection-mobile-views" role="group" aria-label="Inspection mobile view"><button type="button" aria-pressed={mobile==="table"} onClick={()=>setMobile("table")}>Table & issues</button><button type="button" aria-pressed={mobile==="model"} onClick={()=>{setModelShown(true);setMobile("model");}}>Live 3D model</button></div>
      <div className="inspection-data">
        <WorkspaceTabs compact panelId="full-inspection-content" id="full-inspection" label="Full inspection views" value={tab} onChange={value=>{onTab(value);setDetail(false);}} items={[{id:"bom",label:"BOM"},{id:"schedule",label:"Schedule"},{id:"issues",label:"Issues"}]} />
        <p className="inspection-purpose">{purpose}</p>
        <div className="inspection-view-actions"><button type="button" onClick={()=>setModelShown(!modelShown)} aria-pressed={!modelShown}>{modelShown?"Focus table":"Show linked model"}</button><button className="inspection-filter-toggle" type="button" aria-controls="inspection-filter-controls" aria-expanded={filtersShown} onClick={()=>setFiltersShown(!filtersShown)}>{filtersShown?"Hide filters":"Filters"} · {shown.length}/{rows.length}</button><button type="button" disabled={!detail&&(!occurrence||!review.current)} onClick={()=>setDetail(!detail)}>{detail?"Back to inspection table":"Selected component details"}</button></div>
        <div id="inspection-filter-controls" className="inspection-filter-controls" data-filters-open={filtersShown}><div className="inspection-filters"><label>Search physical parts<input aria-label="Search full inspection" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Part, product or dimension" /></label><label>Group<select aria-label="Full inspection group" value={group} onChange={e=>{setGroup(e.target.value);setRole("all");}}><option value="all">All groups</option>{schedule.map(g=><option key={g.id} value={g.id}>{g.label} · {g.quantity}</option>)}</select></label><label>Role<select aria-label="Full inspection role" value={role} onChange={e=>setRole(e.target.value)}><option value="all">All roles</option>{schedule.filter(g=>group==="all"||g.id===group).flatMap(g=>g.roles).map(r=><option key={r.id} value={r.id}>{r.label} · {r.quantity}</option>)}</select></label></div><p role="status">{shown.length} of {rows.length} physical occurrences · quantities and variant identities retained. Group membership does not establish interchangeability.</p></div>
        <div hidden={detail} className="inspection-scroll" ref={scroll} role="tabpanel" id={detail?undefined:"full-inspection-content"} aria-labelledby={`full-inspection-tab-${tab}`} tabIndex={0}>
          {tab==="issues"?<>{properties&&processContext&&<ProcessIssues applied={applied} source={source} document={properties} context={processContext} filterIds={shown.map(o=>o.row.componentId)}/>}<ManufacturingSchedule applied={applied} view="issues" query={search} filterIds={shown.map(o=>o.row.componentId)} source={source} properties={properties} activeId={activeId} syntheticExample={syntheticExample} onNavigate={request=>{onClose();onNavigate(request);}} /></>: <>
          {!review.current&&<p className="p-4">Applied data is stale or unavailable. Review source bindings before using a current manufacturing schedule.</p>}
          {!shown.length&&<p className="p-4">No matching physical occurrences. Change the search or filters.</p>}
          <table className="inspection-table"><caption className="sr-only">{tab==="bom"?"Exact physical BOM occurrences":"Complete applied manufacturing schedule"}</caption><thead><tr><th scope="col">Physical occurrence</th>{tab==="schedule"?MANUFACTURING_COLUMNS.map(label=><th scope="col" key={label}>{label}</th>):<><th scope="col">Qty / nominal L × W × T</th><th scope="col">Applied material & variant</th><th scope="col">Grain / edges / finish</th></>}</tr></thead><tbody>{shown.map(o=><tr key={o.row.componentId} data-inspection-panel={o.row.componentId} aria-selected={activeId===o.row.componentId}>
            <td><button type="button" aria-pressed={activeId===o.row.componentId} aria-label={`Inspect ${o.label}`} onClick={()=>onSelect([o.row.componentId])}>{inspectorPanelName(source,o.row.componentId)}</button><small>{o.groupLabel} / {o.roleLabel}</small>{tab==="schedule"&&<AppliedDimensions compact occurrence={o.row.manufacturingDimensions}/>}<button type="button" className="inspection-details-action" aria-label={`Specifications for ${inspectorPanelName(source,o.row.componentId)}`} onClick={()=>{onSelect([o.row.componentId]);setDetail(true);}}>Specifications</button></td>
            {tab==="schedule"?o.row.cells.map((cell,i)=><td key={i} data-full-schedule-field={MANUFACTURING_COLUMNS[i]}>{i===1?inspectorPanelName(source,o.row.componentId):referenceSummary(cell)}</td>):<><td>{o.row.quantity}<small>{o.nominal}</small><AppliedDimensions compact occurrence={o.row.manufacturingDimensions}/></td><td>{o.material}<small>{referenceSummary(o.row.variantId)}</small></td><td>{o.grain}<small>{o.edges}</small><small>{o.finish}</small></td></>}
          </tr>)}</tbody></table>
          <details className="p-4"><summary>Unverified hardware · excluded from approved purchasing</summary>{source.bom.filter(l=>l.kind==="hardware").map(l=><p key={l.id}>{l.partNames.join(" / ")} · {l.quantity} unverified allowance · approved purchasing quantity 0</p>)}</details></>}
        </div>
        {detail&&occurrence&&properties&&review.current&&<div className="inspection-scroll" role="tabpanel" id="full-inspection-content" aria-labelledby={`full-inspection-tab-${tab}`}><InspectionOccurrence occurrence={occurrence} source={source} properties={properties} onEdit={category=>{onClose();onNavigate({...review.proof,componentId:occurrence.row.componentId,target:{category}});}} onDrawing={onPanelDrawing?()=>{onClose();onPanelDrawing(occurrence.row.componentId,()=>{setDetail(true);});}:undefined} /></div>}
        {detail&&(!occurrence||!review.current)&&<p>Current applied details unavailable. Review the source and bindings; pending values have not been substituted.</p>}
        <details className="inspection-revision"><summary>Source & revision status</summary><p>{review.current?"Current applied binding checked; no manufacturing approval.":"Source or applied binding requires review; current editing links are withheld."}</p><TechnicalReference label="Engineering revision" value={review.proof.engineeringRevision}/><TechnicalReference label="Applied specification" value={review.proof.appliedFingerprint}/></details>
      </div>
      <RetainedSurface open={open&&modelShown} selector="#workspace-live-model" className="retained-model" />
    </div>
  </WorkspaceDialog>;
}
