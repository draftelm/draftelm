import { Plane, Ray, Vector3 } from "three";
import { MANUAL_OFFSET_LIMIT_MM } from "./manualInspection";
import type { ManualAxis, ManualOffset } from "./manualInspection";
import { SCENE_UNITS_PER_MM } from "./viewerGeometry";

export const DRAG_AXES: Record<ManualAxis, Vector3> = {
  xMm: new Vector3(1, 0, 0), yMm: new Vector3(0, 1, 0), zMm: new Vector3(0, 0, 1),
};
export interface AxisDrag { axis: ManualAxis; before: ManualOffset; plane: Plane; start: Vector3 }

/** A fixed world plane containing the chosen axis, maximally facing the initial ray.
 * End-on axes are deliberately unavailable; orbit or use numeric movement. */
export function beginAxisDrag(axis: ManualAxis, before: ManualOffset, anchor: Vector3, ray: Ray): AxisDrag | null {
  const direction = DRAG_AXES[axis];
  if (Math.abs(ray.direction.dot(direction)) > .985) return null;
  const normal = ray.direction.clone().addScaledVector(direction, -ray.direction.dot(direction)).normalize();
  const plane = new Plane().setFromNormalAndCoplanarPoint(normal, anchor);
  const start = ray.intersectPlane(plane, new Vector3());
  return start && start.toArray().every(Number.isFinite) ? { axis, before: { ...before }, plane, start } : null;
}

/** Total manual offset, constrained to one world axis. No engineering geometry is written. */
export function updateAxisDrag(drag: AxisDrag, ray: Ray): ManualOffset | null {
  if (Math.abs(ray.direction.dot(drag.plane.normal)) < .05) return null;
  const hit = ray.intersectPlane(drag.plane, new Vector3());
  if (!hit) return null;
  const mm = drag.before[drag.axis] + hit.sub(drag.start).dot(DRAG_AXES[drag.axis]) / SCENE_UNITS_PER_MM;
  if (!Number.isFinite(mm)) return null;
  const value = Math.max(-MANUAL_OFFSET_LIMIT_MM, Math.min(MANUAL_OFFSET_LIMIT_MM, mm));
  // Display precision only, not snapping or a manufacturing tolerance. Preserve untouched decimals exactly.
  return { ...drag.before, [drag.axis]: Math.round(value * 100) / 100 || 0 };
}

export interface InspectionCamera { enabled: boolean; enableDamping: boolean; update: () => unknown }
/** One input transaction per retained Canvas; no displacement store. */
export class InspectionInteraction {
  dragging = false;
  settled = false;
  camera: InspectionCamera | null = null;
  cancel: (() => void) | null = null;
  beforeLock: (() => void) | null = null;
  suppressClickUntil = 0;
  private restore: (() => void) | null = null;
  registerCamera(camera: InspectionCamera, beforeLock: () => void) { this.camera = camera; this.beforeLock = beforeLock; }
  unregisterCamera(camera: InspectionCamera) { if (this.camera === camera) { this.cancel?.(); this.camera = null; this.beforeLock = null; } }
  setSettled(settled: boolean) { this.settled = settled; }
  acquire(cancel: () => void): boolean {
    if (this.dragging || !this.settled || !this.camera) return false;
    this.beforeLock?.();
    const camera = this.camera, enabled = camera.enabled;
    this.dragging = true; this.cancel = cancel;
    camera.enabled = false;
    this.restore = () => { camera.enabled = enabled; };
    return true;
  }
  release() {
    this.dragging = false; this.cancel = null;
    this.restore?.(); this.restore = null;
    this.suppressClickUntil = performance.now() + 100;
  }
  get blocksPicking() { return this.dragging || performance.now() < this.suppressClickUntil; }
}
