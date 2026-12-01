/** Session owner. Supply a live applied-input getter, never a captured revision
 * string. Call invalidate for New/Open/navigation and dispose on unmount. */
import type { PlanningJob, PlanningResult } from './contracts';
import type { PlanningJobInputs } from './job';
import { assertCurrentPlanningJob } from './job';
import { compactPlanningJob, expandPlanningResult } from './compact';
import { validatePlanningResult } from './validator';
import { configurationBinding, validateResponse, MAX_BROWSER_PLANNING_COMPONENTS } from './protocol';
import type { ExecutionFailure, JobHeader, SolveRequest } from './protocol';
import type { SolverProgress } from './solver';
export interface PlanningWorker {
  onmessage:((e:MessageEvent)=>void)|null;onerror:((e:ErrorEvent)=>void)|null;onmessageerror:((e:MessageEvent)=>void)|null;
  postMessage:(message:SolveRequest)=>void;terminate:()=>void;
}
export class PlanningExecutionError extends Error { constructor(public code:ExecutionFailure,message:string){super(message);this.name='PlanningExecutionError';} }
export class PlanningWorkerClient {
  private active:{worker:PlanningWorker;reject:(error:PlanningExecutionError)=>void;timer:ReturnType<typeof setTimeout>}|null=null;
  private disposed=false;
  private previous:{result:PlanningResult;job:PlanningJob;current:()=>PlanningJobInputs;stale:boolean}|null=null;
  private generation=0;
  private owner=globalThis.crypto.randomUUID();
  constructor(private factory:()=>PlanningWorker,private timeoutMs=120000){}
  private stop(code:ExecutionFailure,message:string){const active=this.active;if(!active)return;this.active=null;clearTimeout(active.timer);active.worker.onmessage=null;active.worker.onerror=null;active.worker.onmessageerror=null;active.worker.terminate();active.reject(new PlanningExecutionError(code,message));}
  cancel(){this.stop('cancelled','Beam saw cutting optimisation cancelled.');}
  invalidate(){if(this.previous)this.previous.stale=true;this.stop('stale-source','Applied source or planning settings changed.');}
  dispose(){this.stop('disposed','Planning workspace disposed.');this.disposed=true;this.previous=null;}
  get retainedResult():{result:PlanningResult;status:'current'|'stale'}|null {
    const p=this.previous;if(!p)return null;
    if(!p.stale)try{assertCurrentPlanningJob(p.job,p.current());}catch{p.stale=true;}
    return {result:p.result,status:p.stale?'stale':'current'};
  }
  start(job:PlanningJob,current:()=>PlanningJobInputs,onProgress?:(event:SolverProgress)=>void):Promise<PlanningResult>{
    if(this.disposed)return Promise.reject(new PlanningExecutionError('disposed','Planning workspace disposed.'));
    this.stop('replaced','A replacement optimisation job started.');
    if(job.demand.length>MAX_BROWSER_PLANNING_COMPONENTS)return Promise.reject(new PlanningExecutionError('resource-limit-exceeded','Browser planning currently supports at most 100 physical panel occurrences.'));
    try{assertCurrentPlanningJob(job,current());}catch{return Promise.reject(new PlanningExecutionError('stale-source','Applied source is stale.'));}
    const header:JobHeader={protocol:1,jobId:`${this.owner}/${++this.generation}`,binding:job.binding,appliedSourceIdentity:job.appliedSourceIdentity,configurationBinding:configurationBinding(job)};
    return new Promise((resolve,reject)=>{
      let worker:PlanningWorker;
      try{worker=this.factory();}catch{reject(new PlanningExecutionError('worker-unavailable','Browser Web Worker execution is unavailable.'));return;}
      const timer=setTimeout(()=>this.stop('resource-limit-exceeded','Worker execution exceeded the session time limit; no result accepted.'),this.timeoutMs);
      const active={worker,reject,timer};this.active=active;
      const release=()=>{if(this.active!==active)return;this.active=null;clearTimeout(timer);worker.onmessage=null;worker.onerror=null;worker.onmessageerror=null;worker.terminate();};
      worker.onerror=()=>{if(this.active===active)this.stop('execution-failure','Browser worker initialization or execution failed.');};
      worker.onmessageerror=()=>{if(this.active===active)this.stop('execution-failure','Worker message could not be deserialized.');};
      worker.onmessage=e=>{
        if(this.active!==active)return;
        if(!validateResponse(e.data)){this.stop('execution-failure','Malformed worker response.');return;}
        const response=e.data;
        if(response.jobId!==header.jobId)return; // late/foreign job cannot replace this job
        if(response.binding!==header.binding||response.appliedSourceIdentity!==header.appliedSourceIdentity||response.configurationBinding!==header.configurationBinding){this.stop('stale-source','Worker response binding changed.');return;}
        if(response.type==='failure'){this.stop(response.code,response.message);return;}
        if(response.type==='progress'){try{onProgress?.(response.progress);}catch{this.stop('execution-failure','Progress observer failed.');}return;}
        try{
          assertCurrentPlanningJob(job,current());
        }catch{this.stop('stale-source','Late result rejected: applied source or saw settings changed.');return;}
        try{
          const result=expandPlanningResult(job,response.result);
          const checked=validatePlanningResult(job,result);
          if(!checked.valid)throw Error('Returned layout failed independent validation.');
          // Validate after owner callbacks too. No worker-origin trust shortcut.
          assertCurrentPlanningJob(job,current());
          this.previous={result,job,current,stale:false};release();resolve(result);
        }catch{this.stop('execution-failure','Returned layout or provenance failed independent acceptance.');}
      };
      try{worker.postMessage({...header,type:'solve',input:compactPlanningJob(job)});}catch{this.stop('invalid-inputs','Worker input preparation or transfer failed.');}
    });
  }
}
