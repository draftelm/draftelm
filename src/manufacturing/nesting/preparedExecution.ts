/** Preparation, solve and independent verification are pure worker operations.
 * Verification uses a fresh worker and rebuilds authoritative demand from the
 * original source capture, never the solver's submitted dimensions. */
import { PlanningInputError } from './contracts';
import { preparePlanningInputs } from './preparation';
import { createPlanningJob } from './job';
import { compactPlanningJob, expandPlanningJob, compactPlanningResult, expandPlanningResult } from './compact';
import { solvePlanningJob } from './solver';
import { validateCurrentPlanningResult } from './validator';
import { equalManufacturingData } from '../canonical';
import { MAX_BROWSER_PLANNING_COMPONENTS } from './protocol';
import { validPreparedHeader, preparationBinding } from './preparedProtocol';
import type { PreparedRequest, PreparedResponse } from './preparedProtocol';
export function executePreparedRequest(r:PreparedRequest, send:(v:PreparedResponse)=>void):void {
  if(!validPreparedHeader(r)||!['prepare-solve','verify'].includes(r.type)||!r.capture)throw Error('Malformed preparation worker request');
  const h={protocol:1 as const,jobId:r.jobId,sourceBinding:r.sourceBinding};
  try{
    if(!Array.isArray(r.capture.source?.components)||!r.capture.document||!r.capture.config||!Array.isArray(r.capture.stocks)||!Array.isArray(r.capture.selections)||!Array.isArray(r.capture.exclusions))throw Error('Invalid preparation inputs');
    if(r.capture.source.components.filter(c=>c.kind==='panel').length>MAX_BROWSER_PLANNING_COMPONENTS)throw Error('Browser component resource limit exceeded');
    if(preparationBinding(r.capture)!==r.sourceBinding)throw Error('Changed preparation source binding');
    send({...h,type:'progress',progress:{stage:r.type==='verify'?'acceptance':'preparation'}});
    const current=preparePlanningInputs(r.capture), job=createPlanningJob(current);
    if(r.type==='verify'){
      if(!r.output)throw Error('Missing result to verify');
      const submitted=expandPlanningJob(r.output.input);
      if(!equalManufacturingData(job,submitted))throw Error('Worker candidate demand differs from authoritative applied source');
      const result=expandPlanningResult(job,r.output.result);
      if(!validateCurrentPlanningResult(job,result,current).valid)throw Error('Independent returned layout validation failed');
      send({...h,type:'verified'});
    }else{
      const result=solvePlanningJob(job,current,{onProgress:progress=>send({...h,type:'progress',progress})});
      send({...h,type:'completed',output:{input:compactPlanningJob(job),result:compactPlanningResult(job,result)}});
    }
  }catch(error){const message=error instanceof Error?error.message:'Worker execution failure';send({...h,type:'failure',code:/resource limit/i.test(message)?'resource-limit-exceeded':error instanceof PlanningInputError||/binding|input|compact|candidate|layout|selection/i.test(message)?'invalid-inputs':'execution-failure',message:message.slice(0,2000)});}
}
