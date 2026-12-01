import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Ray, Vector2, Vector3 } from "three";
import { beginAxisDrag, DRAG_AXES, InspectionInteraction, updateAxisDrag } from "../src/components/furniture/inspectionDrag";
import { EMPTY_MANUAL_OFFSETS, MANUAL_AXES, manualOffsetFor, setManualOffset } from "../src/components/furniture/manualInspection";
import { createDemoChestSpecification, generateFurniture } from "../src/furniture";

const before = { xMm: 12.1234567, yMm: -42.7654321, zMm: 89.1234567 };
const anchor = new Vector3(.32, .5, -.1);
const ray = (position: Vector3, point: Vector3) => new Ray(position.clone(), point.clone().sub(position).normalize());
for (const position of [new Vector3(2, 1.5, -3), new Vector3(-3, 2, 4), new Vector3(4, -2, 3)]) {
  for (const axis of MANUAL_AXES) for (const mm of [175.25, -325.5]) {
    test(`${position.toArray()}: ${axis} ray-driven ${mm} mm changes only that engineering axis`, () => {
      const start = beginAxisDrag(axis, before, anchor, ray(position, anchor))!;
      assert(start);
      const value = updateAxisDrag(start, ray(position, anchor.clone().addScaledVector(DRAG_AXES[axis], mm * .001)))!;
      assert.equal(value[axis], Math.round((before[axis] + mm) * 100) / 100);
      for (const other of MANUAL_AXES.filter(a => a !== axis)) assert.equal(value[other], before[other]);
      assert.deepEqual(start.before, before);
    });
  }
}
test("perspective, pan and zoom map pointer rays into the same world displacement", () => {
  for (const distance of [1, 3, 20]) {
    const camera = new PerspectiveCamera(40, 1.7, .0001, 100);
    camera.position.set(distance, distance / 2, -distance); camera.lookAt(anchor); camera.updateMatrixWorld(true);
    const pointerRay = (point: Vector3) => { const ndc = point.clone().project(camera); const p = new Vector3(new Vector2(ndc.x, ndc.y).x, ndc.y, .5).unproject(camera); return ray(camera.position, p); };
    const drag = beginAxisDrag("xMm", before, anchor, pointerRay(anchor))!;
    assert.equal(updateAxisDrag(drag, pointerRay(anchor.clone().add(new Vector3(.2, 0, 0))))!.xMm, 212.12);
  }
});
for (const axis of MANUAL_AXES) test(`${axis}: end-on rays refuse drag; no unstable fallback to screen axes`, () => {
  const position = anchor.clone().addScaledVector(DRAG_AXES[axis], 3);
  assert.equal(beginAxisDrag(axis, before, anchor, ray(position, anchor)), null);
});
test("parallel plane, NaN and infinite movement retain last valid value; bounds clamp both signs", () => {
  const position = new Vector3(2, 1, -3), drag = beginAxisDrag("xMm", before, anchor, ray(position, anchor))!;
  assert.equal(updateAxisDrag(drag, new Ray(anchor, new Vector3(1, 0, 0))), null);
  assert.equal(updateAxisDrag(drag, new Ray(new Vector3(NaN, 0, 0), new Vector3(0, 1, 0))), null);
  assert.equal(updateAxisDrag(drag, new Ray(new Vector3(Infinity, 0, 0), new Vector3(0, 1, 0))), null);
  for (const sign of [-1, 1]) {
    const shiftedOrigin = position.clone().add(new Vector3(sign * 100, 0, 0));
    assert.equal(updateAxisDrag(drag, new Ray(shiftedOrigin, ray(position, anchor).direction))!.xMm, sign * 10000);
  }
});
test("single transaction locks the existing camera and restores its prior enabled state", () => {
  for (const enabled of [true, false]) {
    const lock = new InspectionInteraction(), camera = { enabled, enableDamping: true, update() {} };
    lock.camera = camera;
    assert.equal(lock.acquire(() => {}), false, "must wait for automatic motion");
    lock.settled = true;
    let cancelled = false;
    assert(lock.acquire(() => { cancelled = true; lock.release(); }));
    assert.equal(camera.enabled, false); assert(lock.blocksPicking);
    assert.equal(lock.acquire(() => {}), false);
    lock.cancel!(); assert(cancelled); assert.equal(camera.enabled, enabled); assert.equal(lock.dragging, false); assert.equal(lock.cancel, null);
    lock.release(); assert.equal(camera.enabled, enabled);
  }
});
test("drag preview and exact rollback preserve independently displaced occurrences and engineering source", () => {
  const source = generateFurniture(createDemoChestSpecification()), snapshot = JSON.stringify(source), ids = source.components.filter(p => p.kind === "panel").map(p => p.id);
  const id = "chest/drawer-1/front", other = "chest/drawer-2/front", camera = new Vector3(2, 1, -3);
  let offsets = setManualOffset(setManualOffset(EMPTY_MANUAL_OFFSETS, id, before, ids), other, { xMm: -700, yMm: 8, zMm: 12 }, ids);
  const drag = beginAxisDrag("zMm", manualOffsetFor(offsets, id), anchor, ray(camera, anchor))!;
  offsets = setManualOffset(offsets, id, updateAxisDrag(drag, ray(camera, anchor.clone().add(new Vector3(0, 0, -.5))))!, ids);
  assert.equal(manualOffsetFor(offsets, id).zMm, -410.88);
  offsets = setManualOffset(offsets, id, drag.before, ids);
  assert.deepEqual(manualOffsetFor(offsets, id), before);
  assert.deepEqual(manualOffsetFor(offsets, other), { xMm: -700, yMm: 8, zMm: 12 });
  assert.equal(JSON.stringify(source), snapshot);
});
