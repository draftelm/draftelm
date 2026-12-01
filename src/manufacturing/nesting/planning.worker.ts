/** Browser-only entry: pure domain imports, no React, server IO or WebGL. Each
 * worker executes one job. Cancellation terminates it; no busy-loop message
 * cancellation claim. The client independently validates returned geometry. */
import { PlanningInputError } from './contracts';
import { expandPlanningJob, compactPlanningResult } from './compact';
import { solveCapturedPlanningJob } from './solver';
import { configurationBinding, validateRequest, MAX_BROWSER_PLANNING_COMPONENTS } from './protocol';
import type { WorkerResponse, JobHeader } from './protocol';
const host=self as unknown as {onmessage:((e:MessageEvent)=>void)|null;postMessage:(v:WorkerResponse)=>void};
host.onmessage=e=>{
  if(!validateRequest(e.data))throw Error('Malformed beam saw worker request');
  const request=e.data;
  const header:JobHeader={protocol:1,jobId:request.jobId,binding:request.binding,appliedSourceIdentity:request.appliedSourceIdentity,configurationBinding:request.configurationBinding};
  try{
    const job=expandPlanningJob(request.input);
    if(job.demand.length>MAX_BROWSER_PLANNING_COMPONENTS)throw Error('Browser component resource limit exceeded');
    if(job.binding!==header.binding||job.appliedSourceIdentity!==header.appliedSourceIdentity||configurationBinding(job)!==header.configurationBinding)throw Error('Mismatched capture/configuration binding');
    const result=solveCapturedPlanningJob(job,{onProgress:progress=>host.postMessage({...header,type:'progress',progress})});
    host.postMessage({...header,type:'completed',result:compactPlanningResult(job,result)});
  }catch(error){
    const message=error instanceof Error?error.message:'Worker execution failed';
    host.postMessage({...header,type:'failure',code:/resource limit/i.test(message)?'resource-limit-exceeded':error instanceof PlanningInputError||/compact|binding|capture|input/i.test(message)?'invalid-inputs':'execution-failure',message:message.slice(0,2000)});
  }
};
