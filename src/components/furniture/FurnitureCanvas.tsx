"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Mesh, MeshStandardMaterial } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { modelFramingDistance } from "./cameraFraming";
import { EMPTY_MANUAL_OFFSETS } from "./manualInspection";
import type { ManualOffsets } from "./manualInspection";
import SceneTransforms from "./SceneTransforms";
import TranslationGizmo from "./TranslationGizmo";
import { InspectionInteraction } from "./inspectionDrag";
import type { ManualOffset } from "./manualInspection";
import ModelFirstCameraControls from "./ModelFirstCameraControls";
import type { CameraViewMode, ModelFitRequest } from "./ModelFirstCameraControls";
import { unionViewBounds, visibleModelBounds } from "./modelFraming";
const INITIAL_MODEL_FIT: ModelFitRequest = { serial: 0, selectionOnly: false };
import { createExplosionPlan, explosionBounds } from "./explosion";
import type { ExplosionMode } from "./explosion";
import { drawerMotionBounds } from "./drawerMotion";
import type { DrawerGroup, DrawerPositions } from "./drawerMotion";
import type { PanelRole, PreviewModel } from "./viewerGeometry";

function CameraControls({ bounds, resetKey, displayBounds, interaction }: { interaction: InspectionInteraction; bounds: NonNullable<PreviewModel["bounds"]>; displayBounds: NonNullable<PreviewModel["bounds"]>; resetKey: number }) {
  const currentDisplay = useRef(displayBounds), framedBounds = useRef(bounds);
  useEffect(() => { currentDisplay.current = displayBounds; }, [displayBounds]);
  const { get, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null), fittedDistance=useRef(0);
  const size=useThree(state=>state.size);
  useEffect(() => {
    // Three owns this imperative camera; read it inside the effect, not from React render data.
    const { camera, gl, size } = get();
    const orbit = new OrbitControls(camera, gl.domElement);
    controls.current = orbit;
    interaction.registerCamera(orbit, () => { const position = camera.position.clone(), target = orbit.target.clone(); const damping = orbit.enableDamping; orbit.enableDamping = false; orbit.update(); camera.position.copy(position); orbit.target.copy(target); orbit.update(); orbit.enableDamping = damping; });
    const frameBounds = unionViewBounds(bounds, currentDisplay.current);
    framedBounds.current = frameBounds;
    const radius = Math.hypot(...frameBounds.size) / 2;
    const distance = modelFramingDistance(radius,camera instanceof PerspectiveCamera?camera.fov:45,size.width,size.height);
    fittedDistance.current=distance;
    // Front is negative Z. Move the camera, never mirror/rotate furniture coordinates.
    const directionLength = Math.hypot(0.5, 0.3, 1);
    camera.position.set(frameBounds.center[0] + distance * 0.5 / directionLength, frameBounds.center[1] + distance * 0.3 / directionLength, frameBounds.center[2] - distance / directionLength);
    camera.near = Math.max(radius / 1000, 0.0001);
    camera.far = Math.max(distance * 30, 100);
    camera.updateProjectionMatrix();
    orbit.target.set(...frameBounds.center);
    orbit.minDistance = radius * 0.15;
    orbit.maxDistance = distance * 10;
    orbit.enableDamping = true;
    const render = () => {
      gl.domElement.dataset.cameraView=JSON.stringify({position:camera.position.toArray(),target:orbit.target.toArray(),relativeDistance:camera.position.distanceTo(orbit.target)/fittedDistance.current});
      invalidate();
    };
    orbit.addEventListener("change", render);
    orbit.update();
    invalidate();
    return () => { orbit.removeEventListener("change", render); interaction.cancel?.(); orbit.dispose(); controls.current = null; interaction.unregisterCamera(orbit); };
  }, [bounds, get, invalidate, resetKey, interaction]);
  useEffect(()=>{
    const orbit=controls.current;if(!orbit||size.width<=0||size.height<=0||!fittedDistance.current)return;
    const {camera}=get(),next=modelFramingDistance(Math.hypot(...framedBounds.current.size)/2,camera instanceof PerspectiveCamera?camera.fov:45,size.width,size.height);
    camera.position.sub(orbit.target).multiplyScalar(next/fittedDistance.current).add(orbit.target);
    fittedDistance.current=next;orbit.maxDistance=next*10;camera.far=Math.max(camera.far,next*30);camera.updateProjectionMatrix();orbit.update();invalidate();
  },[size.width,size.height,bounds,get,invalidate]);
  useFrame(() => { if (!interaction.dragging) controls.current?.update(); });
  return null;
}

function RendererUnavailable({ onReady }: { onReady: (ready: boolean) => void }) {
  useEffect(() => { onReady(false); }, [onReady]);
  return <p className="p-8">WebGL is unavailable. You can still inspect components and the BOM below.</p>;
}
function RendererStatus({ onReady, selectedIds }: { onReady: (ready: boolean) => void; selectedIds: string[] }) {
  const get = useThree(s => s.get);
  useEffect(() => {
    const canvas = get().gl.domElement;
    const lost = () => onReady(false), restored = () => onReady(true);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => { canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", restored); };
  }, [get, onReady]);
  // Read actual rendered mesh colours. This evidence is never project authority.
  useEffect(() => {
    const { gl, scene } = get(), ids: string[] = [];
    scene.traverse(node => { if (node instanceof Mesh && node.material instanceof MeshStandardMaterial && node.userData.componentId && node.material.color.getHexString() === "fbbf24") ids.push(node.userData.componentId); });
    gl.domElement.dataset.highlightedOccurrences = JSON.stringify(ids.sort());
    gl.domElement.setAttribute("aria-label", `3D furniture model · ${ids.length} highlighted physical panels`);
  }, [get, selectedIds]);
  return null;
}

interface Props {
  inspectionContext: string; onManualOffset: (id: string, value: ManualOffset) => void; onManualStatus: (status: string) => void;
  manualOffsets?: ManualOffsets; inspectionActive?: boolean; inspectionId?: string | null;
  modelFirst?: boolean; fitRequest?: ModelFitRequest; onCameraModeChange?: (mode: CameraViewMode) => void;
  background?: string; model: PreviewModel;
  drawers: DrawerGroup[];
  positions: DrawerPositions;
  maximumMm: number;
  visible: Record<PanelRole, boolean>;
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  resetKey: number;
  explosionMode: ExplosionMode;
  explosionAmount: number;
  explosionBusy: boolean;
  onExplosionBusy: (busy: boolean) => void;
  onRendererReady: (ready: boolean) => void;
}

export default function FurnitureCanvas({ inspectionContext, onManualOffset, onManualStatus, manualOffsets=EMPTY_MANUAL_OFFSETS,inspectionActive=false,inspectionId=null,modelFirst=false,fitRequest=INITIAL_MODEL_FIT,onCameraModeChange,background = "#101b2b", model, drawers, positions, maximumMm, visible, selectedIds, onSelect, resetKey, explosionMode, explosionAmount, explosionBusy, onExplosionBusy, onRendererReady }: Props) {
  const interaction = useMemo(() => new InspectionInteraction(), []);
  const select = (ids: string[]) => { if (!interaction.blocksPicking) onSelect(ids); };
  const plan = useMemo(() => createExplosionPlan(model, drawers), [model, drawers]);
  const expanded = explosionAmount > 0 || explosionBusy;
  const bounds = useMemo(() => expanded ? explosionBounds(model, drawers, plan, maximumMm) : drawerMotionBounds(model, drawers, maximumMm), [expanded, model, drawers, plan, maximumMm]);
  const displayBounds=useMemo(()=>visibleModelBounds(model,drawers,positions,maximumMm,visible,plan,explosionMode,explosionAmount,undefined,manualOffsets)??model.bounds,[model,drawers,positions,maximumMm,visible,plan,explosionMode,explosionAmount,manualOffsets]);
  const closedBounds=useMemo(()=>visibleModelBounds(model,drawers,{},maximumMm,visible,plan,explosionMode,0,undefined,manualOffsets)??model.bounds,[model,drawers,maximumMm,visible,plan,explosionMode,manualOffsets]);
  const viewBounds=useMemo(()=>displayBounds&&closedBounds?unionViewBounds(displayBounds,closedBounds):bounds,[displayBounds,closedBounds,bounds]);
  const selectedBounds=useMemo(()=>visibleModelBounds(model,drawers,positions,maximumMm,visible,plan,explosionMode,explosionAmount,selectedIds,manualOffsets),[model,drawers,positions,maximumMm,visible,plan,explosionMode,explosionAmount,selectedIds,manualOffsets]);
  if (!bounds || !model.bounds || model.error) return <p className="p-8">{model.error || "No panels to display."}</p>;
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.001, far: 100 }}
      gl={{ antialias: true }}
      fallback={<RendererUnavailable onReady={onRendererReady} />}
      onCreated={() => onRendererReady(true)}
      onPointerMissed={event => { if (event.type === "click") select([]); }}
    >
      <color attach="background" args={[background]} />
      <ambientLight intensity={1.4} />
      <directionalLight position={[-2, 3, -4]} intensity={2.5} />
      <directionalLight position={[2, 1, 3]} intensity={1.5} />
      {modelFirst&&viewBounds?<ModelFirstCameraControls interaction={interaction} bounds={viewBounds} selectedBounds={selectedBounds} selectedIds={selectedIds} resetKey={resetKey} fitRequest={fitRequest} onModeChange={onCameraModeChange}/>:<CameraControls interaction={interaction} bounds={bounds} resetKey={resetKey} displayBounds={displayBounds ?? bounds} />}
      <RendererStatus onReady={onRendererReady} selectedIds={selectedIds} />
      <SceneTransforms interaction={interaction} manualOffsets={manualOffsets} inspectionActive={inspectionActive} model={model} drawers={drawers} positions={positions} maximumMm={maximumMm} mode={explosionMode} amount={explosionAmount} plan={plan} visible={visible} selectedIds={selectedIds} onSelect={select} onBusy={onExplosionBusy} />
      {inspectionActive && <TranslationGizmo id={inspectionId} offsets={manualOffsets} interaction={interaction} context={inspectionContext} onSet={onManualOffset} onStatus={onManualStatus} />}
    </Canvas>
  );
}
