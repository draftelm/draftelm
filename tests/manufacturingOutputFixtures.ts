import { createDemoChestSpecification } from "../src/furniture";
import { processFixture } from "./manufacturingProcessFixtures";
import { dimensionCases } from "./manufacturingDimensionEngineFixtures";
export function outputFixture(name="D",drawers=4){
  const c=dimensionCases.find(c=>c.name===name)!;
  const specification=createDemoChestSpecification();
  specification.drawerCount=drawers;
  specification.dimensions.width=c.finished.u+4;
  // Source-defined facade geometry, not a manufacturing compensation equation.
  const f=specification.construction.fronts,t=specification.panels.carcass.thickness;
  specification.dimensions.height=c.finished.v*drawers+2*t-f.overlay.top-f.overlay.bottom+f.edgeGap.top+f.edgeGap.bottom+(drawers-1)*f.verticalGap;
  const x=processFixture(c.build,c.removal,specification);
  const configuration={schemaVersion:1 as const,assignments:[x.assignment("group",x.source.components.filter(p=>/^chest\/drawer-\d+\/front$/.test(p.id)).map(p=>p.id))]};
  return {...x,expected:c,configuration,projectId:x.content.identity.id};
}
