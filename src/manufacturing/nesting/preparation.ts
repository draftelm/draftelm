/** An explicit supplemental layout selection bound to the entire captured
 * applied source, not a production approval. Known constraints cannot relax. */
import type { PlanningJobInputs } from './job';
import type { PlanningConstraintReview } from './contracts';
import { createAppliedManufacturingProjection } from '../dimensions/applied';
import { assemblePlanningCandidates } from '../dimensions/planning';
export type PlanningPreparationInputs=Omit<PlanningJobInputs,'projection'|'reviews'>&{selections:Omit<PlanningConstraintReview,'appliedSourceIdentity'|'inputFingerprint'>[]};
export function preparePlanningInputs(capture:PlanningPreparationInputs):PlanningJobInputs {
  const {selections,...inputs}=capture;
  const projection=createAppliedManufacturingProjection(inputs.source,inputs.document,inputs.config,inputs.projectId);
  const assembly=assemblePlanningCandidates(inputs.source,inputs.document,inputs.config,inputs.projectId,projection);
  const byId=new Map(assembly.candidates.map(c=>[c.exactOccurrenceIds[0],c]));
  const reviews=selections.map(s=>{
    const c=byId.get(s.occurrenceId);if(!c)throw Error('Layout selection must resolve to an exact applied candidate.');
    return {...s,appliedSourceIdentity:projection.sourceIdentity,inputFingerprint:c.inputFingerprint};
  });
  return {...inputs,projection,reviews};
}
