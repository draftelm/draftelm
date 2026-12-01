import type { PlanningPreparationInputs } from './preparation';
import type { PreparedRequest, PreparedResponse, PreparedOutput } from './preparedProtocol';
import { validPreparedHeader, preparationBinding } from './preparedProtocol';
import { equalManufacturingData } from '../canonical';
import { PlanningExecutionError } from './workerClient';
import { MAX_BROWSER_PLANNING_COMPONENTS } from './protocol';
import type { ExecutionFailure } from './protocol';
export interface PreparationWorker {onmessage:((e:MessageEvent)=>void)|null;onerror:((e:ErrorEvent)=>void)|null;onmessageerror:((e:MessageEvent)=>void)|null;postMessage:(r:PreparedRequest)=>void;terminate:()=>void}
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
/** A session has one active worker at a time. Release the solve worker before
 * starting an independent acceptance worker. UI retains indexed evidence and
 * numeric layouts; full explanatory strings need not expand on the main thread. */
export class PreparedPlanningClient {
  private active:{worker:PreparationWorker;reject:(e:PlanningExecutionError)=>void;timer:ReturnType<typeof setTimeout>;token:number}|null=null;
  private generation=0;private owner=crypto.randomUUID();private disposed=false;
  private retained:{output:PreparedOutput;capture:PlanningPreparationInputs;current:()=>PlanningPreparationInputs;stale:boolean}|null=null;
  constructor(private factory:()=>PreparationWorker,private timeoutMs=120000){}
  private release(){const a=this.active;if(a){this.active=null;clearTimeout(a.timer);a.worker.onmessage=null;a.worker.onerror=null;a.worker.onmessageerror=null;a.worker.terminate();}return a;}
  private stop(code:ExecutionFailure,message:string){this.release()?.reject(new PlanningExecutionError(code,message));}
  cancel(){this.stop('cancelled','Beam saw cutting optimisation cancelled.');}
  invalidate(){if(this.retained)this.retained.stale=true;this.stop('stale-source','Applied source or planning settings changed.');}
  dispose(){this.stop('disposed','Planning workspace disposed.');this.disposed=true;this.retained=null;}
  get retainedResult(){const p=this.retained;if(!p)return null;if(!p.stale)try{p.stale=!equalManufacturingData(p.capture,p.current());}catch{p.stale=true;}return {output:p.output,status:p.stale?'stale' as const:'current' as const};}
  start(input:PlanningPreparationInputs,current:()=>PlanningPreparationInputs,onProgress?:(p:Extract<PreparedResponse,{type:'progress'}>['progress'])=>void):Promise<PreparedOutput>{
    if(this.disposed)return Promise.reject(new PlanningExecutionError('disposed','Planning workspace disposed.'));
    this.stop('replaced','Replacement optimisation started.');
    if(!input?.source?.components || input.source.components.filter(c=>c.kind==='panel').length>MAX_BROWSER_PLANNING_COMPONENTS)return Promise.reject(new PlanningExecutionError('resource-limit-exceeded','Browser planning currently supports at most 100 physical panel occurrences.'));
    let capture:PlanningPreparationInputs;let sourceBinding:string;
    try{capture=structuredClone(input);if(!equalManufacturingData(capture,current()))throw Error('Changed source');sourceBinding=preparationBinding(capture);}catch{return Promise.reject(new PlanningExecutionError('invalid-inputs','Invalid or stale applied preparation input.'));}
    const token=++this.generation,header={protocol:1 as const,jobId:`${this.owner}/${token}`,sourceBinding};
    return new Promise((resolve,reject)=>{
      let output:PreparedOutput|undefined;
      const launch=(type:'prepare-solve'|'verify')=>{
        let worker:PreparationWorker;try{worker=this.factory();}catch{reject(new PlanningExecutionError('worker-unavailable','Browser Web Workers are unavailable.'));return;}
        const timer=setTimeout(()=>this.stop('resource-limit-exceeded','Worker stage exceeded the session time limit.'),this.timeoutMs);
        const active={worker,reject,timer,token};this.active=active;
        worker.onerror=()=>{if(this.active===active)this.stop('execution-failure','Worker initialization or execution failed.');};
        worker.onmessageerror=()=>{if(this.active===active)this.stop('execution-failure','Worker message deserialization failed.');};
        worker.onmessage=e=>{
          if(this.active!==active)return;const r=e.data as PreparedResponse;
          if(!validPreparedHeader(r)){this.stop('execution-failure','Malformed worker envelope.');return;}
          if(r.jobId!==header.jobId)return;
          if(r.sourceBinding!==sourceBinding){this.stop('stale-source','Changed worker source binding.');return;}
          if(r.type==='failure'){this.stop(['invalid-inputs','execution-failure','resource-limit-exceeded'].includes(r.code)?r.code:'execution-failure',typeof r.message==='string'?r.message.slice(0,2000):'Malformed worker failure.');return;}
          if(r.type==='progress'){
            const p=r.progress;
            if(!p||!['preparation','acceptance','strategy','validation','selection','completed'].includes(p.stage)||('strategy' in p&&(!Number.isSafeInteger(p.strategy)||p.strategy<1||p.strategy>8||!Number.isSafeInteger(p.strategies)||p.strategies<p.strategy||p.strategies>8||!Number.isSafeInteger(p.work)||p.work<0||p.work>10000000))){this.stop('execution-failure','Malformed worker progress.');return;}
            try{onProgress?.(p);}catch{this.stop('execution-failure','Progress observer failed.');}return;
          }
          let isCurrent=false;try{isCurrent=equalManufacturingData(capture,current());}catch{/* Missing owner source. */}
          if(!isCurrent){this.stop('stale-source','Late worker result rejected because applied inputs changed.');return;}
          if(type==='prepare-solve'&&r.type==='completed'&&r.output?.input?.version===1&&Array.isArray(r.output.input.records)&&r.output.input.records.length<=250000&&r.output.result?.productionEligible===false&&r.output.result.manufacturingReady===false){
            output=r.output;this.release();launch('verify');return;
          }
          if(type==='verify'&&r.type==='verified'&&output){
            // Retained data cannot be mutated behind a subsequent currency check.
            this.retained={output:freeze(output),capture:freeze(capture),current,stale:false};this.release();resolve(output);return;
          }
          this.stop('execution-failure','Malformed or unexpected worker result.');
        };
        try{worker.postMessage({...header,type,capture,...(output?{output}:{})});}catch{this.stop('execution-failure','Worker transfer failed.');}
      };
      launch('prepare-solve');
    });
  }
}
