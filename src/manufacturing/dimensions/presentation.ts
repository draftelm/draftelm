import { dimensionReference } from "./references";
/** Shared terminology and formatting only; no dimension arithmetic. ASCII paper
 * formatting is supported by the existing vector PDF font. */
import type { DimensionCalculationOutput, DimensionsMm, Requirement } from "./contracts";
import type { AppliedDimensionOccurrence } from "./applied";
export const dimensionNumber = (n:number) => String(Number(n.toFixed(3)));
export const dimensionSize = (r:Requirement<DimensionsMm>, separator=" × ") => r.state==="known" ? `${[r.value.u,r.value.v,r.value.t].map(dimensionNumber).join(separator)} mm` : "Unresolved";
export const dimensionAmount = (r:Requirement<number>) => r.state==="known" ? `${dimensionNumber(r.value)} mm` : "Unresolved";
export function calculationStatus(r:DimensionCalculationOutput):string {
  if(r.cuttingBlank.state==="known"&&r.calculation!=="blocked")return "Manufacturing calculation available · unverified";
  if(r.preparedSubstrate.state==="known")return "Partially resolved";
  if(r.finished.state==="known")return "Finished geometry established · calculation blocked";
  return "Calculation blocked · finished semantics unresolved";
}
export function appliedDimensionNotes(o:AppliedDimensionOccurrence, advanced=false):{label:string;text:string;sourceId?:string}[] {
  const r=o.result;
  const notes=[
    {label:"Required finished U x V x T",text:dimensionSize(r.finished," x ")},
    {label:"Prepared substrate U x V x T",text:dimensionSize(r.preparedSubstrate," x ")},
    {label:"Calculated initial cutting blank U x V x T",text:dimensionSize(r.cuttingBlank," x ")},
    {label:"Raw / finished thickness",text:`${dimensionAmount(r.rawStockThicknessMm)} / ${dimensionAmount(r.finishedThicknessMm)}`},
    {label:"Applied process",text:o.profileName?`${o.profileName}; v${r.processPin.state==="known"?r.processPin.value.version:"?"}; ${o.assignment}`:"Missing process profile"},
    {label:"Calculation / eligibility",text:`${calculationStatus(r).split(" · ").join("; ")}. Production cutting eligibility blocked.`},
  ];
  const diagnostics=[...new Set(r.unresolved.filter(d=>d.code!=="unapproved-rule").map(d=>`${d.path}: ${d.message}`))];
  notes.push({label:"Unresolved requirements",text:(advanced ? diagnostics.join("; ") : diagnostics.length ? diagnostics.slice(0,2).join("; ")+(diagnostics.length>2?`; ${diagnostics.length-2} more requirements in detailed inspection.`:"" ) : "")||"Trusted approval and exact stock/layout requirements remain unresolved."});
  const frame=o.input.frame.orientation;
  notes.push({label:"Physical axes",text:`U=${frame.u.sign>0?"+":"-"}${frame.u.axis.toUpperCase()}; V=${frame.v.sign>0?"+":"-"}${frame.v.axis.toUpperCase()}; T=${frame.normal.sign>0?"+":"-"}${frame.normal.axis.toUpperCase()}`});
  if(!advanced)notes.push({label:"Edge build-up / preparation removal",text:Object.values(r.perEdge).map((e,i)=>`E${i+1}: ${dimensionAmount(e.effectiveBuildUpMm)} / ${dimensionAmount(e.preparationRemovalMm)}`).join("; ")});
  if(advanced){
    Object.entries(r.perEdge).forEach(([key,value],i)=>notes.push({label:`E${i+1} (${key})`,text:`${value.axis.toUpperCase()} build-up ${dimensionAmount(value.effectiveBuildUpMm)}; preparation removal ${dimensionAmount(value.preparationRemovalMm)}`}));
    notes.push({label:"Exact occurrence / variant",text:`${o.occurrenceId}; ${o.variantId}; quantity ${o.quantity}`},
      {label:"Profile / rule pins",text:[r.processPin.state==="known"?`${r.processPin.value.id} v${r.processPin.value.version} ${dimensionReference(r.processPin.value.fingerprint)}`:"Unresolved",...r.rules.map(p=>`${p.id} v${p.version} ${dimensionReference(p.fingerprint)}`)].join("; ")},
      {label:"Provenance",text:[...new Set(r.sources.map(s=>`${s.kind}: ${s.reference} / ${s.revision}`))].join("; ")||"Unresolved"},
      {label:"Applied source",text:`${r.binding.projectId}; ${dimensionReference(r.binding.engineeringRevision)}; input ${dimensionReference(r.inputFingerprint)}`},
      {label:"Calculation explanation",text:"Finished envelope less physical E1/E2 build-up along U and E3/E4 along V gives prepared substrate. Independent preparation removal gives the initial blank. Kerf and sheet trims are separate stock/machine inputs."});
  }
  return notes;
}
