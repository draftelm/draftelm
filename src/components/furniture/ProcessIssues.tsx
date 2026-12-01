"use client";
import { useMemo } from "react";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing/types";
import type { ProcessConfiguration } from "../../manufacturing/process/assignments";
import { createAppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import type { AppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";
import { manufacturingFingerprint as fingerprint } from "../../manufacturing/canonical";
import { inspectorPanelName } from "./InspectorCategories";
export interface ProcessIssueContext { config: ProcessConfiguration; projectId: string; onOpen: (id: string, path: string, proof: string) => void }
export const processIssueProof=(source:FurnitureResult,document:PanelManufacturingDocument,config:ProcessConfiguration)=>fingerprint({source:source.specificationRevision,document,config});
export default function ProcessIssues({applied,source,document,context,filterIds}:{applied?:AppliedManufacturingProjection;source:FurnitureResult;document:PanelManufacturingDocument;context:ProcessIssueContext;filterIds?:string[]}) {
  const assessment=useMemo(()=>{
    try {
      const projection=applied??createAppliedManufacturingProjection(source,document,context.config,context.projectId);
      return {error:"",issues:projection.occurrences.filter(o=>!filterIds||filterIds.includes(o.occurrenceId)).map(o=>{
        const unique=new Map<string,{path:string;message:string;category:string}>();
        for(const d of o.result.unresolved){
          // Property completeness already has its own existing issue navigation.
          // Approval is one project-wide blocker rather than one per rule.
          if(d.code==="unapproved-rule"||d.path==="grain"||(d.path.startsWith("surfaceTreatments/")&&d.code!=="incompatible-process")||/^edges\/[^/]+$/.test(d.path)||d.path.endsWith("nominalProductThicknessMm"))continue;
          const category=["faceConstraint","allowedRotations"].includes(d.path)?"Stock / nesting blocker":d.code==="missing-profile"||d.path.startsWith("rules/")||d.path==="process"?"Process configuration":"Calculation blocker";
          unique.set(`${d.path}:${d.message}`,{path:d.path,message:d.message,category});
        }
        if(!o.profileName){unique.clear();unique.set("process",{path:"process",message:"Missing process profile. Configure a reusable profile, then review this exact occurrence's assignment.",category:"Process configuration"});}
        return {id:o.occurrenceId,items:[...unique.values()]};
      })};
    }catch(e){return {error:e instanceof Error?e.message:"Stale applied source",issues:[]};}
  },[applied,source,document,context.config,context.projectId,filterIds]);
  const proof=processIssueProof(source,document,context.config);
  return <section className="process-context" aria-label="Manufacturing process issues"><h3>Manufacturing dimension requirements</h3>
    <p>Approval blocker: trusted production approval is unavailable. Production cutting eligibility blocked; overall manufacturing release blocked.</p>
    <p>Stock / nesting blocker: exact stock sheets, grain/face/rotation constraints and machine settings require explicit future configuration.</p>
    {assessment.error&&<p role="status">Geometry / applied source blocker: {assessment.error}</p>}
    <details><summary>Process requirements · {assessment.issues.filter(i=>i.items.length).length} affected physical components</summary>{assessment.issues.filter(i=>i.items.length).map(issue=><div key={issue.id}><strong>{inspectorPanelName(source,issue.id)}</strong><ul>{issue.items.map((d,i)=><li key={i}><p>{d.category}: {d.message}</p><button type="button" onClick={()=>context.onOpen(issue.id,d.path,proof)}>Resolve process requirement · {d.path}</button></li>)}</ul></div>)}</details></section>;
}
