import { PlanningWorkerClient } from './workerClient';
/** Webpack emits a separate browser worker asset; never a synchronous fallback. */
export function createBrowserPlanningClient(){
  return new PlanningWorkerClient(()=>new Worker(new URL('./planning.worker.ts',import.meta.url),{type:'module',name:'draftelm-beam-saw-planning'}));
}
import { PreparedPlanningClient } from './preparedClient';
export function createBrowserPreparedPlanningClient(){
  return new PreparedPlanningClient(()=>new Worker(new URL('./prepared.worker.ts',import.meta.url),{type:'module',name:'draftelm-beam-saw-preparation'}));
}
