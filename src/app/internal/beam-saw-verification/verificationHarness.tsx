'use client';
import {useEffect,useRef,useState} from 'react';
import {createBrowserPreparedPlanningClient} from '../../../manufacturing/nesting/browserWorker';
import type {PreparedPlanningClient} from '../../../manufacturing/nesting/preparedClient';
import type {PlanningPreparationInputs} from '../../../manufacturing/nesting/preparation';
import type {PreparedOutput} from '../../../manufacturing/nesting/preparedProtocol';
interface HarnessEvidence {phase:string;events:unknown[];gaps:{phase:string;ms:number}[];longTasks:{phase:string;ms:number}[];timings:Record<string,number>;summary:unknown;error:string|null;running:boolean}
interface HarnessAPI {evidence:HarnessEvidence;prepare:(count:number)=>Promise<void>;start:()=>Promise<PreparedOutput>;cancel:()=>void;changeKerf:()=>void;invalidate:()=>void;dispose:()=>void}
declare global {interface Window {__beamSawHarness?:HarnessAPI}}
export default function VerificationHarness(){
  const [status,setStatus]=useState('Internal verification ready'),[summary,setSummary]=useState(''),[ticks,setTicks]=useState(0);
  const client=useRef<PreparedPlanningClient|null>(null),current=useRef<PlanningPreparationInputs|null>(null),fixtureWorker=useRef<Worker|null>(null);
  useEffect(()=>{
    const evidence:HarnessEvidence={phase:'idle',events:[],gaps:[],longTasks:[],timings:{},summary:null,error:null,running:false};
    const c=createBrowserPreparedPlanningClient();client.current=c;
    let last=performance.now(),alive=true;
    const heartbeat=setInterval(()=>{const now=performance.now();if(evidence.running)evidence.gaps.push({phase:evidence.phase,ms:now-last});last=now;setTicks(n=>n+1);},16);
    const observer=typeof PerformanceObserver!=='undefined'?new PerformanceObserver(list=>{for(const e of list.getEntries())if(evidence.running)evidence.longTasks.push({phase:evidence.phase,ms:e.duration});}):null;
    try{observer?.observe({type:'longtask',buffered:false});}catch{/* Browser does not expose long tasks. */}
    const api:HarnessAPI={evidence,
      prepare:count=>new Promise((resolve,reject)=>{
        c.invalidate();fixtureWorker.current?.terminate();const t=performance.now();evidence.phase='fixture';evidence.running=true;evidence.error=null;evidence.gaps=[];evidence.longTasks=[];evidence.events=[];
        const w=new Worker(new URL('./fixture.worker.ts',import.meta.url),{type:'module',name:'draftelm-internal-applied-fixture'});fixtureWorker.current=w;
        w.onerror=()=>{w.terminate();fixtureWorker.current=null;evidence.running=false;reject(Error('Fixture worker failed'));};
        w.onmessage=e=>{if(!alive)return;current.current=e.data;evidence.timings.fixtureMs=performance.now()-t;w.onmessage=null;w.onerror=null;w.terminate();fixtureWorker.current=null;evidence.running=false;evidence.phase='idle';setStatus(`Prepared ${count} explicit illustrative components`);resolve();};w.postMessage(count);
      }),
      start:async()=>{
        const input=current.current;if(!input)throw Error('Prepare an actual applied fixture first');
        const t=performance.now();evidence.phase='transfer-preparation';evidence.running=true;evidence.error=null;evidence.events=[];evidence.gaps=[];evidence.longTasks=[];evidence.timings={};setStatus('Preparing component demand');
        try{
          const promise=c.start(input,()=>current.current!,p=>{evidence.phase=p.stage;evidence.events.push({...p,atMs:performance.now()-t});if(p.stage==='strategy'&&evidence.timings.firstStrategyMs===undefined)evidence.timings.firstStrategyMs=performance.now()-t;setStatus(p.stage==='strategy'?`Evaluating strategy ${p.strategy} of ${p.strategies}; ${p.work} work units`:p.stage);});
          evidence.timings.synchronousStartMs=performance.now()-t;
          const output=await promise;evidence.phase='result-acceptance';const accept=performance.now();
          evidence.summary={metrics:output.result.metrics,search:output.result.search,reconciliation:output.result.reconciliation,productionEligible:output.result.productionEligible,manufacturingReady:output.result.manufacturingReady,records:output.input.records.length};
          setSummary(JSON.stringify(evidence.summary,null,2));evidence.timings.acceptancePresentationMs=performance.now()-accept;evidence.timings.totalMs=performance.now()-t;setStatus('Completed — independently validated planning only');
          return output;
        }catch(error){evidence.error=error instanceof Error&&'code' in error?String(error.code):String(error);setStatus(evidence.error);throw error;}
        finally{evidence.running=false;evidence.phase='idle';}
      },cancel:()=>c.cancel(),changeKerf:()=>{if(current.current)current.current.settings.kerf+=.2;},invalidate:()=>c.invalidate(),dispose:()=>c.dispose()};
    window.__beamSawHarness=api;
    const onNavigation=()=>{c.dispose();fixtureWorker.current?.terminate();};window.addEventListener('pagehide',onNavigation);
    return()=>{alive=false;clearInterval(heartbeat);observer?.disconnect();onNavigation();window.removeEventListener('pagehide',onNavigation);delete window.__beamSawHarness;};
  },[]);
  return <main style={{maxWidth:920,padding:24,margin:'auto'}}><h1>Internal Beam Saw / Panel Saw Cutting Optimisation verification</h1><p>Illustrative planning only. No production approval or executable machine program.</p><p>Recursive straight-cut mathematical layouts; explicit fixture saw kerf. No machine certification.</p><div style={{display:'flex',flexWrap:'wrap',gap:12}}>{[11,29,100].map(n=><button key={n} onClick={()=>void window.__beamSawHarness?.prepare(n).catch(()=>setStatus('Preparation failed'))}>Prepare {n} components</button>)}<button onClick={()=>void window.__beamSawHarness?.start().catch(()=>{})}>Optimise</button><button onClick={()=>window.__beamSawHarness?.cancel()}>Cancel optimisation</button><button onClick={()=>window.__beamSawHarness?.changeKerf()}>Change saw kerf</button></div><p role="status">{status}</p><label>Responsiveness interaction <input aria-label="Responsiveness interaction"/></label><p>Heartbeat: <output aria-label="Heartbeat">{ticks}</output></p><pre style={{whiteSpace:'pre-wrap'}}>{summary}</pre></main>;
}
