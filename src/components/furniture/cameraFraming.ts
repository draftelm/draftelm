/** Viewport framing only, in existing viewer world units. No furniture geometry. */
export function modelFramingDistance(radius:number,fovDegrees:number,width:number,height:number):number {
  const vertical=fovDegrees*Math.PI/360;
  const half=Math.min(vertical,Math.atan(Math.tan(vertical)*Math.max(width,1)/Math.max(height,1)));
  return radius/Math.sin(half)*1.08;
}
