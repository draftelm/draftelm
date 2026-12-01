/** Internal verification only. Pure fixture construction, never a live project
 * migration, machine default or nominal-dimension nesting substitute. */
import { planningPreparationFixture } from '../../../../tests/sheetOptimisationFixtures';
import { createDemoChestSpecification, generateFurniture } from '../../../furniture';
const host=self as unknown as {onmessage:((e:MessageEvent)=>void)|null;postMessage:(v:unknown)=>void};
host.onmessage=e=>{
  const count=e.data as number;
  if(![11,29,100,500].includes(count))throw Error('Unsupported internal verification fixture');
  const source=count===11?(()=>{const s=createDemoChestSpecification();s.drawerCount=1;return generateFurniture(s);})():count===29?generateFurniture(createDemoChestSpecification()):undefined;
  const parts=count>=100?Array.from({length:count},(_,i)=>({u:180+(i*73%660)+.25,v:140+(i*47%460)+.5})):[];
  host.postMessage(planningPreparationFixture(parts,1800,2400,source,count>=100));
};
