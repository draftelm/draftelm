import { dimensionReference } from "../../manufacturing/dimensions/references";
import type { AppliedDimensionOccurrence } from "../../manufacturing/dimensions/applied";
import { appliedDimensionNotes, calculationStatus, dimensionSize } from "../../manufacturing/dimensions/presentation";
/** Applied read-only results. Existing process controls own all editing. */
export default function AppliedDimensions({occurrence,compact=false}:{occurrence?:AppliedDimensionOccurrence;compact?:boolean}){
  if(!occurrence)return <p className="unified-warning">Current applied manufacturing dimensions unavailable. Review source bindings.</p>;
  const r=occurrence.result,notes=appliedDimensionNotes(occurrence);
  const values=<><dl className="applied-dimensions-grid">{notes.slice(0,5).filter(n=>n.label!=="Raw / finished thickness").map(n=><div key={n.label}><dt>{n.label.replaceAll(" x "," × ")}</dt><dd>{n.text.replaceAll(" x "," × ")}</dd></div>)}</dl><p>{calculationStatus(r)}</p><p className="unified-warning">Production cutting eligibility blocked · unverified calculation</p><details><summary>Physical edges, rules & unresolved requirements</summary><dl className="applied-dimensions-grid">{appliedDimensionNotes(occurrence,true).filter((n,i)=>i>=6||n.label==="Raw / finished thickness").map(n=><div key={n.label}><dt>{n.label}</dt><dd>{n.text}</dd></div>)}</dl><p>Forward rule contributions describe material removal and applied build-up; finished geometry remains authoritative.</p></details></>;
  return <section className="applied-dimensions" aria-label="Applied manufacturing dimensions" data-dimension-occurrence={occurrence.occurrenceId} data-dimension-source={dimensionReference(r.inputFingerprint)}>
    {compact?<details><summary>Manufacturing dimensions · finished {dimensionSize(r.finished)} · calculated blank {dimensionSize(r.cuttingBlank)}</summary>{values}</details>:<><h3>Applied manufacturing dimensions</h3>{values}</>}
  </section>;
}
