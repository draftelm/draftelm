"use client";
import { useId } from "react";

/** Read-only presentation of the existing draft/review/Apply owners. */
export default function ManufacturingWorkflowBar({pending,applied,fileDirty,reason,onReview,reviewing=false,reviewed=false}:{reviewed?:boolean;reviewing?:boolean;pending:boolean;applied:boolean;fileDirty:boolean;reason:string|null;onReview:()=>void}) {
  const id=useId();
  return <div className="manufacturing-workflow-bar" role="region" aria-label="Manufacturing edit actions" data-workflow-state={pending?reason?"blocked-draft":reviewed?"reviewed":"draft":applied&&fileDirty?"applied-unsaved":"applied"}>
    <strong role="status">{pending?reason?"Draft blocked — not applied":reviewed?"Reviewed proposal — not applied":"Draft change — not applied":applied&&fileDirty?"Applied to project · Not yet saved to file":applied?"Applied specification · matches downloaded project":"Applied specification"}</strong>
    {pending&&!reviewing&&<button type="button" onClick={onReview} disabled={!!reason} aria-describedby={id}>Review changes</button>}
    <p id={id} role={pending&&reason?"status":undefined}>{reviewing?"Review the values below, confirm the exact scope, then Apply to project.":reason??"Review the exact fields and scope, then Apply to project. Save project is a separate file download."}</p>
  </div>;
}
