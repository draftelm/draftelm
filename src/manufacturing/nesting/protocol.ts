import type { CompactPlanningInput, CompactPlanningResult } from './compact';
import type { SolverProgress } from './solver';
import type { PlanningJob } from './contracts';
import { manufacturingFingerprint } from '../canonical';
import { dimensionReference } from '../dimensions/references';
export const WORKER_PROTOCOL=1;
export type ExecutionFailure='invalid-inputs'|'stale-source'|'execution-failure'|'resource-limit-exceeded'|'worker-unavailable'|'cancelled'|'replaced'|'disposed';
export interface JobHeader { protocol:1; jobId:string; binding:string; appliedSourceIdentity:string; configurationBinding:string }
export interface SolveRequest extends JobHeader { type:'solve'; input:CompactPlanningInput }
export type WorkerResponse=JobHeader & ({type:'progress';progress:SolverProgress}|{type:'completed';result:CompactPlanningResult}|{type:'failure';code:ExecutionFailure;message:string});
export const configurationBinding=(job:PlanningJob)=>dimensionReference(manufacturingFingerprint({stocks:job.stocks,settings:job.settings}));
const text=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<256;
export function validHeader(v:unknown):v is JobHeader {
  if(!v||typeof v!=='object')return false;const h=v as JobHeader;
  return h.protocol===WORKER_PROTOCOL&&[h.jobId,h.binding,h.appliedSourceIdentity,h.configurationBinding].every(text);
}
export function validateRequest(v:unknown):v is SolveRequest {
  if(!validHeader(v))return false;const r=v as SolveRequest;
  return r.type==='solve'&&!!r.input&&r.input.version===1&&Array.isArray(r.input.records)&&r.input.records.length<=250000&&Object.keys(r).sort().join(',')==='appliedSourceIdentity,binding,configurationBinding,input,jobId,protocol,type';
}
export function validateResponse(v:unknown):v is WorkerResponse {
  if(!validHeader(v))return false;const r=v as WorkerResponse;
  if(r.type==='failure')return ['invalid-inputs','stale-source','execution-failure','resource-limit-exceeded','worker-unavailable'].includes(r.code)&&typeof r.message==='string'&&r.message.length<=2000;
  if(r.type==='completed')return !!r.result&&r.result.kind==='planning-nesting-result'&&Array.isArray(r.result.sheets)&&r.result.sheets.length<=2000;
  if(r.type!=='progress'||!r.progress)return false;
  const p=r.progress;
  return ['strategy','validation','selection','completed'].includes(p.stage)&&Number.isSafeInteger(p.strategy)&&p.strategy>=1&&Number.isSafeInteger(p.strategies)&&p.strategies>=p.strategy&&p.strategies<=8&&Number.isSafeInteger(p.work)&&p.work>=0&&p.work<=10000000;
}

/** Conservative measured browser envelope, not a machine or pure solver limit. */
export const MAX_BROWSER_PLANNING_COMPONENTS=100;
