import type { PanelComponent,Vector3 } from "../../furniture";
import type { Point2,Projection } from "../types";
import { cameraDirection } from "../edgeVisibility";

const EPS=1e-7,axes=["x","y","z"] as const;
const cross=(a:Point2,b:Point2,c:Point2)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
export const polygonArea=(p:Point2[])=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a.x*b.y-b.x*a.y;},0))/2;
function hull(points:Point2[]):Point2[]{const p=points.sort((a,b)=>a.x-b.x||a.y-b.y),lo:Point2[]=[],hi:Point2[]=[];for(const a of p){while(lo.length>1&&cross(lo[lo.length-2],lo[lo.length-1],a)<=EPS)lo.pop();lo.push(a);}for(const a of [...p].reverse()){while(hi.length>1&&cross(hi[hi.length-2],hi[hi.length-1],a)<=EPS)hi.pop();hi.push(a);}return [...lo.slice(0,-1),...hi.slice(0,-1)];}
function half(p:Point2[],a:Point2,b:Point2,inside:boolean):Point2[]{const out:Point2[]=[];for(let i=0;i<p.length;i++){const x=p[i],y=p[(i+1)%p.length],dx=cross(a,b,x),dy=cross(a,b,y),ix=inside?dx>=-EPS:dx<=EPS,iy=inside?dy>=-EPS:dy<=EPS;if(ix)out.push(x);if(ix!==iy){const t=dx/(dx-dy);out.push({x:x.x+(y.x-x.x)*t,y:x.y+(y.y-x.y)*t});}}return out;}
function subtract(p:Point2[],shadow:Point2[]):Point2[][]{let remaining=p;const visible:Point2[][]=[];for(let i=0;i<shadow.length&&remaining.length>2;i++){const a=shadow[i],b=shadow[(i+1)%shadow.length],outside=half(remaining,a,b,false);if(outside.length>2&&polygonArea(outside)>EPS)visible.push(outside);remaining=half(remaining,a,b,true);}return visible;}
export interface VisibleCustomerFace { componentId:string; axis:typeof axes[number]; points:Vector3[] }
/** Exact orthographic ray shadows on axis-aligned panel faces. Computational EPS
 * is not a manufacturing allowance. Fragments are fill-only; original visible
 * edge utilities supply outlines, avoiding artificial fragment seams. */
export function visibleCustomerFaces(panels:PanelComponent[],projection:Projection):VisibleCustomerFace[]{
  const d=cameraDirection(projection),out:VisibleCustomerFace[]=[];
  for(const panel of panels)for(const axis of axes){if(!d[axis])continue;const [u,v]=axes.filter(a=>a!==axis),plane=panel.position[axis]+(d[axis]>0?panel.dimensions[axis]:0),x=panel.position[u],y=panel.position[v];let fragments:Point2[][]=[[{x,y},{x:x+panel.dimensions[u],y},{x:x+panel.dimensions[u],y:y+panel.dimensions[v]},{x,y:y+panel.dimensions[v]}]];
    for(const other of panels){if(other.id===panel.id)continue;const min={...other.position},max={x:min.x+other.dimensions.x,y:min.y+other.dimensions.y,z:min.z+other.dimensions.z};if(d[axis]>0)min[axis]=Math.max(min[axis],plane+EPS);else max[axis]=Math.min(max[axis],plane-EPS);if(max[axis]-min[axis]<=EPS)continue;
      const points=Array.from({length:8},(_,i)=>{const p={x:i&1?max.x:min.x,y:i&2?max.y:min.y,z:i&4?max.z:min.z},t=(p[axis]-plane)/d[axis];return{x:p[u]-d[u]*t,y:p[v]-d[v]*t};}),shadow=hull(points);if(shadow.length<3)continue;fragments=fragments.flatMap(f=>subtract(f,shadow));if(!fragments.length)break;
    }
    for(const f of fragments)out.push({componentId:panel.id,axis,points:f.map(p=>({[axis]:plane,[u]:p.x,[v]:p.y}) as unknown as Vector3)});
  }
  return out;
}
