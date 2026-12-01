import { packPlanningData } from './compact';
import { canonicalDimensionReference } from '../dimensions/references';
import type { PlanningPreparationInputs } from './preparation';
import type { CompactPlanningInput, CompactPlanningResult } from './compact';
import type { SolverProgress } from './solver';
export interface PreparedHeader {protocol:1;jobId:string;sourceBinding:string}
export type PreparedRequest=PreparedHeader&{type:'prepare-solve'|'verify';capture:PlanningPreparationInputs;output?:PreparedOutput};
export interface PreparedOutput {input:CompactPlanningInput;result:CompactPlanningResult}
export type PreparedResponse=PreparedHeader&({type:'progress';progress:SolverProgress|{stage:'preparation'|'acceptance'}}|{type:'completed';output:PreparedOutput}|{type:'verified'}|{type:'failure';code:'invalid-inputs'|'execution-failure'|'resource-limit-exceeded';message:string});
export function validPreparedHeader(v:unknown):v is PreparedHeader {
  if(!v||typeof v!=='object')return false;const h=v as PreparedHeader;return h.protocol===1&&typeof h.jobId==='string'&&h.jobId.length>0&&h.jobId.length<256&&typeof h.sourceBinding==='string'&&h.sourceBinding.length===32;
}

/** Canonical compact-record digest, with exact source equality at acceptance. */
export const preparationBinding=(capture:PlanningPreparationInputs)=>canonicalDimensionReference(packPlanningData(capture));
