"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Quaternion, Raycaster, Sprite, SpriteMaterial, Vector2, Vector3 } from "three";
import { beginAxisDrag, DRAG_AXES, updateAxisDrag } from "./inspectionDrag";
import type { InspectionInteraction } from "./inspectionDrag";
import { MANUAL_AXES, manualOffsetFor } from "./manualInspection";
import type { ManualAxis, ManualOffset, ManualOffsets } from "./manualInspection";

const COLORS = ["#dc3c4b", "#18894e", "#3479ee"];
function createGizmo() {
  const root = new Group(), handles: Mesh[] = [], axes: Group[] = [];
  root.name = "draftelm-translation-gizmo";
  MANUAL_AXES.forEach((axis, i) => {
    const group = new Group(); root.add(group); axes.push(group);
    const material = new MeshBasicMaterial({ color: COLORS[i], depthTest: false, depthWrite: false });
    const shaft = new Mesh(new CylinderGeometry(.022, .022, .75, 12), material);
    const tip = new Mesh(new ConeGeometry(.078, .2, 16), material);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), DRAG_AXES[axis]);
    shaft.quaternion.copy(q); tip.quaternion.copy(q);
    shaft.position.copy(DRAG_AXES[axis]).multiplyScalar(.475); tip.position.copy(DRAG_AXES[axis]).multiplyScalar(.95);
    group.add(shaft, tip);
    // Wider invisible hit target; its only authority is selecting this one axis.
    const picker = new Mesh(new CylinderGeometry(.095, .095, .9, 12), new MeshBasicMaterial({ visible: false }));
    picker.quaternion.copy(q); picker.position.copy(DRAG_AXES[axis]).multiplyScalar(.6); picker.userData.axis = axis;
    group.add(picker); handles.push(picker);
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(32, 32, 29, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS[i]; ctx.font = "bold 40px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(axis[0].toUpperCase(), 32, 34);
    const sprite = new Sprite(new SpriteMaterial({ map: new CanvasTexture(canvas), depthTest: false, depthWrite: false }));
    sprite.position.copy(DRAG_AXES[axis]).multiplyScalar(1.25); sprite.scale.setScalar(.3); group.add(sprite);
  });
  root.traverse(node => { node.renderOrder = 2000; node.frustumCulled = false; });
  return { root, handles, axes };
}

/** Original DRAFTELM axis handles in the existing renderer. A world-ray plane constrains
 * movement; the shared checked command alone writes session offsets. */
export default function TranslationGizmo({ id, offsets, interaction, context, onSet, onStatus }: {
  id: string | null; offsets: ManualOffsets; interaction: InspectionInteraction; context: string;
  onSet: (id: string, value: ManualOffset) => void; onStatus: (status: string) => void;
}) {
  const get = useThree(s => s.get), invalidate = useThree(s => s.invalidate);
  const gizmoRef = useRef<ReturnType<typeof createGizmo> | null>(null), latest = useRef({ offsets, onSet, onStatus });
  const hover = useRef<ManualAxis | null>(null), active = useRef<ManualAxis | null>(null);
  useLayoutEffect(() => { latest.current = { offsets, onSet, onStatus }; }, [offsets, onSet, onStatus]);
  useLayoutEffect(() => { interaction.cancel?.(); }, [id, context, interaction]);
  useEffect(() => {
    const { scene, gl, camera } = get(), canvas = gl.domElement;
    const gizmo = createGizmo(); gizmoRef.current = gizmo;
    scene.add(gizmo.root); invalidate();
    const raycaster = new Raycaster(), pointer = new Vector2();
    function ray(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
      raycaster.setFromCamera(pointer, camera); return raycaster.ray;
    }
    function pick(event: PointerEvent) {
      if (!gizmo.root.visible || !id) return null;
      ray(event); gizmo.root.updateMatrixWorld(true);
      const hit = raycaster.intersectObjects(gizmo.handles.filter((_, i) => gizmo.axes[i].visible), false)[0];
      return (hit?.object.userData.axis as ManualAxis | undefined) ?? null;
    }
    function over(event: PointerEvent) {
      if (interaction.dragging || event.pointerType === "touch") return;
      hover.current = pick(event); canvas.style.cursor = hover.current ? "grab" : ""; invalidate();
    }
    function down(event: PointerEvent) {
      if (event.button !== 0 || event.pointerType === "touch" || interaction.dragging) return;
      const axis = pick(event); if (!axis || !id) return;
      hover.current = axis;
      event.preventDefault(); event.stopImmediatePropagation();
      const drag = beginAxisDrag(axis, manualOffsetFor(latest.current.offsets, id), gizmo.root.position, ray(event));
      if (!drag || !interaction.settled) { latest.current.onStatus("Wait for motion to settle, or orbit away from an end-on axis. Numeric offsets remain available."); return; }
      const targetId = id, pointerId = event.pointerId;
      const ancestors = () => { const nodes: Element[] = []; let p: Element | null = canvas; while (p) { nodes.push(p); p = p.parentElement; } return nodes; };
      const originalParents = ancestors(), dialogs = [...document.querySelectorAll("dialog[open]")];
      const rect = canvas.getBoundingClientRect();
      let ended = false;
      const finish = (commit: boolean, reason: string) => {
        if (ended) return; ended = true;
        window.removeEventListener("pointermove", move, true); window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", cancel, true); window.removeEventListener("blur", blur);
        document.removeEventListener("visibilitychange", visibility);
        window.removeEventListener("scroll", blur, true);
        window.removeEventListener("keydown", key, true); window.removeEventListener("resize", blur);
        document.removeEventListener("pointerdown", outside, true); document.removeEventListener("focusin", focus, true);
        canvas.removeEventListener("lostpointercapture", cancel); canvas.removeEventListener("inspectioncancel", blur);
        canvas.removeEventListener("webglcontextlost", blur); observer.disconnect(); resize.disconnect();
        if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
        interaction.release(); active.current = null; hover.current = null; canvas.style.cursor = "";
        canvas.dataset.inspectionDragging = "false";
        if (!commit) latest.current.onSet(targetId, drag.before);
        latest.current.onStatus(commit ? `${axis[0].toUpperCase()} movement retained · visual inspection only.` : `Movement cancelled (${reason}) · pre-drag offset restored.`);
        invalidate();
      };
      function move(e: PointerEvent) {
        if (e.pointerId !== pointerId) return;
        e.preventDefault(); e.stopImmediatePropagation();
        const value = updateAxisDrag(drag!, ray(e)); if (value) latest.current.onSet(targetId, value);
        invalidate();
      }
      function up(e: PointerEvent) { if (e.pointerId === pointerId) { e.preventDefault(); e.stopImmediatePropagation(); finish(true, "release"); } }
      function cancel(e: PointerEvent) { if (e.pointerId === pointerId) finish(false, "pointer cancellation"); }
      function visibility() { if (document.hidden) blur(); }
      function blur() { finish(false, "focus, viewport or host change"); }
      function key(e: KeyboardEvent) { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); finish(false, "Escape"); } }
      function outside(e: PointerEvent) { if (e.target !== canvas) finish(false, "another control"); }
      function focus(e: FocusEvent) { if (e.target !== canvas) finish(false, "focus change"); }
      const observer = new MutationObserver(() => {
        const next = ancestors(), nextDialogs = [...document.querySelectorAll("dialog[open]")];
        if (next.length !== originalParents.length || next.some((p, i) => p !== originalParents[i]) || nextDialogs.length !== dialogs.length || nextDialogs.some((d, i) => d !== dialogs[i])) blur();
      });
      const resize = new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); if (r.width !== rect.width || r.height !== rect.height || r.x !== rect.x || r.y !== rect.y) blur(); });
      if (!interaction.acquire(() => finish(false, "tool, selection or presentation change"))) return;
      active.current = axis; canvas.dataset.inspectionDragging = "true"; canvas.style.cursor = "grabbing";
      try { canvas.setPointerCapture(pointerId); } catch { finish(false, "pointer capture unavailable"); return; }
      window.addEventListener("pointermove", move, true); window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", cancel, true); window.addEventListener("blur", blur);
      document.addEventListener("visibilitychange", visibility); window.addEventListener("scroll", blur, true);
      window.addEventListener("keydown", key, true); window.addEventListener("resize", blur);
      document.addEventListener("pointerdown", outside, true); document.addEventListener("focusin", focus, true);
      canvas.addEventListener("lostpointercapture", cancel); canvas.addEventListener("inspectioncancel", blur);
      canvas.addEventListener("webglcontextlost", blur);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] }); resize.observe(canvas);
      latest.current.onStatus(`Dragging ${axis[0].toUpperCase()} · release to keep, Escape to cancel.`); invalidate();
    }
    const click = (e: MouseEvent) => { if (interaction.blocksPicking || hover.current) { e.preventDefault(); e.stopImmediatePropagation(); } };
    canvas.addEventListener("pointerdown", down, true); canvas.addEventListener("pointermove", over, true); canvas.addEventListener("click", click, true);
    return () => {
      interaction.cancel?.(); canvas.removeEventListener("pointerdown", down, true); canvas.removeEventListener("pointermove", over, true); canvas.removeEventListener("click", click, true);
      canvas.style.cursor = ""; delete canvas.dataset.inspectionGizmo; scene.remove(gizmo.root); gizmoRef.current = null;
      gizmo.root.traverse(node => { if (node instanceof Mesh) { node.geometry.dispose(); (node.material as MeshBasicMaterial).dispose(); } if (node instanceof Sprite) { node.material.map?.dispose(); node.material.dispose(); } });
    };
  }, [id, get, interaction, invalidate]);
  useFrame(() => {
    const gizmo = gizmoRef.current; if (!gizmo) return;
    const { scene, camera, size, gl } = get(), mesh = id ? scene.getObjectByName(id) : null;
    let visible = !!mesh; for (let p = mesh; p; p = p.parent) if (!p.visible) visible = false;
    gizmo.root.visible = visible;
    if (!mesh || !visible) { if (interaction.dragging) interaction.cancel?.(); delete gl.domElement.dataset.inspectionGizmo; return; }
    mesh.getWorldPosition(gizmo.root.position);
    const distance = camera.position.distanceTo(gizmo.root.position);
    const scale = camera instanceof PerspectiveCamera ? 2 * distance * Math.tan(camera.fov * Math.PI / 360) * 74 / Math.max(size.height, 1) : .15;
    gizmo.root.scale.setScalar(scale);
    const eye = camera.position.clone().sub(gizmo.root.position).normalize();
    gizmo.axes.forEach((group, i) => {
      group.visible = active.current ? active.current === MANUAL_AXES[i] || Math.abs(eye.dot(DRAG_AXES[MANUAL_AXES[i]])) < .985 : Math.abs(eye.dot(DRAG_AXES[MANUAL_AXES[i]])) < .985;
      const material = (group.children[0] as Mesh).material as MeshBasicMaterial;
      material.color.set(active.current === MANUAL_AXES[i] ? "#ffcb42" : hover.current === MANUAL_AXES[i] ? "#fff0b5" : COLORS[i]);
    });
    scene.updateMatrixWorld(true);
    gl.domElement.dataset.inspectionGizmo = JSON.stringify({ id, anchor: gizmo.root.position.toArray(), scale, active: active.current, hover: hover.current, axes: gizmo.axes.map((g, i) => ({ axis: MANUAL_AXES[i], visible: g.visible, handle: gizmo.handles[i].getWorldPosition(new Vector3()).project(camera).toArray() })) });
  });
  return null;
}
