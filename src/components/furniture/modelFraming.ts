import type { PanelRole, PreviewModel, SceneVector } from "./viewerGeometry";
import type { DrawerGroup, DrawerPositions } from "./drawerMotion";
import type { ExplosionMode, ExplosionPlan } from "./explosion";
import { EMPTY_MANUAL_OFFSETS, manualOffsetFor, manualSceneOffset } from "./manualInspection";
import type { ManualOffsets } from "./manualInspection";
import { drawerOffset } from "./drawerMotion";
import { explosionOffsets } from "./explosion";

export type ViewBounds = NonNullable<PreviewModel["bounds"]>;
export const DEFAULT_MODEL_DIRECTION: SceneVector = [0.5, 0.3, -1];
const dot = (a: SceneVector, b: SceneVector) => a.reduce((n, x, i) => n + x * b[i], 0);
const cross = (a: SceneVector, b: SceneVector): SceneVector => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normal = (v: SceneVector): SceneVector => { const length = Math.hypot(...v); return length > 1e-8 ? v.map(x => x / length) as SceneVector : [0, 0, -1]; };

/** Fit actual box corners in the camera basis, rather than a diagonal sphere. */
export function projectedModelDistance(bounds: ViewBounds, fov: number, width: number, height: number, direction: SceneVector = DEFAULT_MODEL_DIRECTION): number {
  const forward = normal(direction), candidate = cross([0,1,0], forward);
  const right = Math.hypot(...candidate) > 1e-8 ? normal(candidate) : [1,0,0] as SceneVector, up = normal(cross(forward, right));
  const vertical = Math.tan(Math.max(5, Math.min(150, fov)) * Math.PI / 360), horizontal = vertical * Math.max(1,width) / Math.max(1,height);
  let distance = 0;
  for (const x of [-1,1]) for (const y of [-1,1]) for (const z of [-1,1]) {
    const corner: SceneVector = [x*bounds.size[0]/2,y*bounds.size[1]/2,z*bounds.size[2]/2], depth = dot(corner,forward);
    distance = Math.max(distance, Math.abs(dot(corner,right))/horizontal + depth, Math.abs(dot(corner,up))/vertical + depth);
  }
  return Math.max(0.001, distance * 1.12);
}
export function unionViewBounds(a: ViewBounds, b: ViewBounds): ViewBounds {
  const min = a.center.map((x,i)=>Math.min(x-a.size[i]/2,b.center[i]-b.size[i]/2));
  const max = a.center.map((x,i)=>Math.max(x+a.size[i]/2,b.center[i]+b.size[i]/2));
  return { center:min.map((x,i)=>(x+max[i])/2) as SceneVector, size:min.map((x,i)=>max[i]-x) as SceneVector };
}
export function sameViewBounds(a: ViewBounds, b: ViewBounds) { return a.center.every((x,i)=>Math.abs(x-b.center[i])<1e-8) && a.size.every((x,i)=>Math.abs(x-b.size[i])<1e-8); }

/** Existing viewer translations only; source panels and manufacturing data stay immutable. */
export function visibleModelBounds(model: PreviewModel, drawers: DrawerGroup[], positions: DrawerPositions, maximumMm: number, visible: Record<PanelRole, boolean>, plan: ExplosionPlan, mode: ExplosionMode, amount: number, selected?: readonly string[], manualOffsets: ManualOffsets = EMPTY_MANUAL_OFFSETS): ViewBounds | null {
  const parents = new Map(drawers.flatMap(d=>d.panels.map(p=>[p.component.id,d.id] as const))), offsets = explosionOffsets(plan,mode,amount);
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  for (const panel of model.panels) {
    if (!visible[panel.role] || selected && !selected.includes(panel.component.id)) continue;
    const parent = parents.get(panel.component.id), drawer = parent ? amount > 0 ? offsets.drawerOffsets[parent] : drawerOffset(positions[parent] ?? 0,maximumMm) : [0,0,0];
    const manual = manualSceneOffset(manualOffsetFor(manualOffsets, panel.component.id));
    for (let i=0;i<3;i++) { const center=manual[i]+panel.center[i]+(drawer?.[i]??0)+(offsets.panelOffsets[panel.component.id]?.[i]??0);min[i]=Math.min(min[i],center-panel.size[i]/2);max[i]=Math.max(max[i],center+panel.size[i]/2); }
  }
  return min.every(Number.isFinite) ? {center:min.map((x,i)=>(x+max[i])/2) as SceneVector,size:min.map((x,i)=>max[i]-x) as SceneVector} : null;
}
