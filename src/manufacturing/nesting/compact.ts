/** Versioned JSON DAG. Canonical JSON-valued provenance strings are factored
 * into records too, avoiding quadratic copies of repeated source snapshots.
 * No binary codec, lossy hash, quantity aggregation or approval token. */
import type { PlanningJob, PlanningResult, Placement } from './contracts';
import { sealPlanningJob } from './job';
type RecordValue = { kind: 'value'; value: string | number | boolean | null }
  | { kind: 'array'; refs: number[] }
  | { kind: 'object'; entries: [string, number][] }
  | { kind: 'json-string'; ref: number };
export interface CompactPlanningInput { version: 1; root: number; records: RecordValue[] }
function freeze<T>(v:T):T { if(v && typeof v==='object' && !Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v; }
export function packPlanningData(value: unknown): CompactPlanningInput {
  const records: RecordValue[]=[], intern=new Map<string,number>(), strings=new Map<string,number>(), objects=new WeakMap<object,number>(), visiting=new WeakSet<object>();
  const put=(r:RecordValue)=>{const key=JSON.stringify(r), old=intern.get(key);if(old!==undefined)return old;if(records.length>=250000)throw Error('Compact record resource limit exceeded');const ref=records.length;records.push(r);intern.set(key,ref);return ref;};
  const visit=(v:unknown,depth=0,preserveOrder=false):number=>{
    if(depth>80)throw Error('Compact depth limit exceeded');
    if(typeof v==='string'){
      const old=strings.get(v);if(old!==undefined)return old;
      let r:number|undefined;
      if(v.length>256 && (v[0]==='{'||v[0]==='[')){
        let parsed;try{parsed=JSON.parse(v);}catch{/* Ordinary text. */}
        // Exact round trip only; no change of canonicalization or numerical pins.
        if(parsed && JSON.stringify(parsed)===v)r=put({kind:'json-string',ref:visit(parsed,depth+1,true)});
      }
      r??=put({kind:'value',value:v});strings.set(v,r);return r;
    }
    if(v===null || typeof v==='boolean' || typeof v==='number' && Number.isFinite(v))return put({kind:'value',value:v});
    if(!v||typeof v!=='object'||Object.getOwnPropertySymbols(v).length)throw Error('Compact input requires finite plain JSON');
    const old=objects.get(v);if(old!==undefined)return old;
    if(visiting.has(v))throw Error('Cyclic compact input');visiting.add(v);
    let ref:number;
    if(Array.isArray(v)){
      if(Object.keys(v).length!==v.length || Array.from({length:v.length},(_,i)=>i).some(i=>!Object.prototype.hasOwnProperty.call(v,i)))throw Error('Sparse compact array');
      ref=put({kind:'array',refs:v.map(x=>visit(x,depth+1,preserveOrder))});
    }else{
      if(Object.getPrototypeOf(v)!==Object.prototype)throw Error('Nonplain compact input');
      const entries=Object.entries(v);if(!preserveOrder)entries.sort(([a],[b])=>a<b?-1:a>b?1:0);
      ref=put({kind:'object',entries:entries.map(([k,x])=>[k,visit(x,depth+1,preserveOrder)])});
    }
    objects.set(v,ref);visiting.delete(v);return ref;
  };
  const root=visit(value);return freeze({version:1,root,records});
}
export function unpackPlanningData(input: CompactPlanningInput): unknown {
  if(!input || input.version!==1 || !Array.isArray(input.records) || input.records.length>250000 || !Number.isSafeInteger(input.root) || input.root!==input.records.length-1)throw Error('Invalid compact envelope');
  const values:unknown[]=[], depths:number[]=[], sizes:number[]=[];
  for(let i=0;i<input.records.length;i++){
    const r=input.records[i];let depth=0,size=0;
    const get=(ref:number)=>{if(!Number.isSafeInteger(ref)||ref<0||ref>=i)throw Error('Invalid or forward compact reference');depth=Math.max(depth,depths[ref]+1);size+=sizes[ref];if(depth>80||size>256*1024*1024)throw Error('Compact expansion resource limit exceeded');return values[ref];};
    let value:unknown;
    if(r?.kind==='value'){
      value=r.value;if(!(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)))throw Error('Invalid compact scalar');size=typeof value==='string'?value.length:8;
    }else if(r?.kind==='json-string'){value=JSON.stringify(get(r.ref));size=(value as string).length;}
    else if(r?.kind==='array'&&Array.isArray(r.refs))value=r.refs.map(get);
    else if(r?.kind==='object'&&Array.isArray(r.entries)){
      const entries=r.entries;if(entries.some(e=>!Array.isArray(e)||e.length!==2||typeof e[0]!=='string')||new Set(entries.map(e=>e[0])).size!==entries.length)throw Error('Invalid compact object');
      value=Object.fromEntries(entries.map(([k,ref])=>[k,get(ref)]));
    }else throw Error('Unknown compact record');
    if(size>256*1024*1024)throw Error('Compact expansion resource limit exceeded');
    values.push(value);depths.push(depth);sizes.push(size);
  }
  return freeze(values[input.root]);
}
export const compactPlanningJob=(job:PlanningJob)=>packPlanningData(job);
export function expandPlanningJob(input:CompactPlanningInput):PlanningJob {
  const job=unpackPlanningData(input) as PlanningJob;
  if(job?.kind!=='planning-nesting-job'||job.manufacturingReady!==false)throw Error('Invalid planning job');
  return sealPlanningJob(job);
}
const evidenceKeys=['variantId','blank','faceConstraints','frame','processPin','rulePins','appliedSourceIdentity','inputFingerprint'] as const;
type EvidenceKey=typeof evidenceKeys[number];
type CompactPlacement=Omit<Placement,EvidenceKey>&{candidateIndex:number};
export type CompactPlanningResult=Omit<PlanningResult,'sheets'>&{sheets:(Omit<PlanningResult['sheets'][number],'placements'>&{placements:CompactPlacement[]})[]};
export function compactPlanningResult(job:PlanningJob,result:PlanningResult):CompactPlanningResult {
  const indices=new Map(job.included.map((c,i)=>[c.occurrenceId,i]));
  return {...result,sheets:result.sheets.map(s=>({...s,placements:s.placements.map(p=>{
    const copy={...p} as Partial<Placement>;for(const k of evidenceKeys)delete copy[k];
    return {...copy,candidateIndex:indices.get(p.occurrenceId)!} as CompactPlacement;
  })}))};
}
export function expandPlanningResult(job:PlanningJob,result:CompactPlanningResult):PlanningResult {
  return {...result,sheets:result.sheets.map(s=>({...s,placements:s.placements.map(p=>{
    const c=job.included[p.candidateIndex];if(!Number.isSafeInteger(p.candidateIndex)||!c||c.occurrenceId!==p.occurrenceId||evidenceKeys.some(k=>Object.prototype.hasOwnProperty.call(p,k)))throw Error('Invalid returned provenance reference');
    const {candidateIndex:_index,...geometry}=p;void _index;const input=c.candidate;
    return {...geometry,variantId:input.variantId,blank:input.cuttingBlankMm,faceConstraints:input.physicalRequirements.faces,frame:input.frame,processPin:input.processPin,rulePins:input.rulePins,appliedSourceIdentity:input.appliedSourceIdentity,inputFingerprint:input.inputFingerprint};
  })}))};
}
