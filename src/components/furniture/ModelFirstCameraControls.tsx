"use client";
import { useCallback, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Box3, Mesh, PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DEFAULT_MODEL_DIRECTION, projectedModelDistance, sameViewBounds, unionViewBounds } from "./modelFraming";
import type { ViewBounds } from "./modelFraming";
import type { InspectionInteraction } from "./inspectionDrag";
import type { SceneVector } from "./viewerGeometry";
export interface ModelFitRequest { serial: number; selectionOnly: boolean }
export type CameraViewMode = "automatic" | "manual";

/** Discard residual damping on a layout change without moving the visible pose. */
function stopMomentum(orbit: OrbitControls) {
  const position=orbit.object.position.clone(),target=orbit.target.clone();
  orbit.enableDamping=false;orbit.update();
  orbit.target.copy(target);orbit.object.position.copy(position);orbit.update();
  orbit.enableDamping=true;
}

/** Viewer-only camera policy. No source panels, motion rules or saved data change. */
export default function ModelFirstCameraControls({interaction,bounds,selectedBounds,selectedIds,resetKey,fitRequest,onModeChange}:{interaction:InspectionInteraction;bounds:ViewBounds;selectedBounds:ViewBounds|null;selectedIds:string[];resetKey:number;fitRequest:ModelFitRequest;onModeChange?:(mode:CameraViewMode)=>void}) {
  const get=useThree(s=>s.get),invalidate=useThree(s=>s.invalidate),size=useThree(s=>s.size);
  const controls=useRef<OrbitControls|null>(null),latest=useRef({bounds,selectedBounds,selectedIds});
  const envelope=useRef(bounds),automatic=useRef(true),programmatic=useRef(false),interacting=useRef(false),fittedDistance=useRef(1);
  const previousSize=useRef({width:0,height:0}),handledFit=useRef(fitRequest.serial),handledReset=useRef(resetKey);
  useEffect(()=>{latest.current={bounds,selectedBounds,selectedIds};},[bounds,selectedBounds,selectedIds]);
  const renderedBounds=useCallback((selectionOnly=false):ViewBounds|null=>{
    const {scene}=get(),box=new Box3();scene.updateMatrixWorld(true);
    scene.traverse(node=>{if(!(node instanceof Mesh)||!node.userData.componentId||selectionOnly&&!latest.current.selectedIds.includes(node.userData.componentId))return;let p:typeof node.parent=node;while(p){if(!p.visible)return;p=p.parent;}box.union(new Box3().setFromObject(node));});
    return box.isEmpty()?null:{center:box.getCenter(new Vector3()).toArray() as SceneVector,size:box.getSize(new Vector3()).toArray() as SceneVector};
  },[get]);
  const observe=useCallback(()=>{const orbit=controls.current;if(!orbit)return;const {camera,gl}=get();gl.domElement.dataset.cameraView=JSON.stringify({position:camera.position.toArray(),target:orbit.target.toArray(),relativeDistance:camera.position.distanceTo(orbit.target)/fittedDistance.current,mode:automatic.current?"automatic":"manual",frameBounds:envelope.current});invalidate();},[get,invalidate]);
  const fit=useCallback((box:ViewBounds,resetDirection=false)=>{
    const orbit=controls.current,{camera,size}=get();if(!orbit||interaction.dragging||size.width<=0||size.height<=0)return;
    programmatic.current=true;
    // Flush orbit damping before placing an explicit camera frame.
    stopMomentum(orbit);
    const direction=resetDirection?new Vector3(...DEFAULT_MODEL_DIRECTION).normalize():camera.position.clone().sub(orbit.target).normalize();
    if(!direction.lengthSq())direction.set(...DEFAULT_MODEL_DIRECTION).normalize();
    const distance=projectedModelDistance(box,camera instanceof PerspectiveCamera?camera.fov:40,size.width,size.height,direction.toArray() as SceneVector),radius=Math.max(.001,Math.hypot(...box.size)/2);
    envelope.current=box;fittedDistance.current=distance;automatic.current=true;
    orbit.target.set(...box.center);camera.position.copy(orbit.target).addScaledVector(direction,distance);
    camera.near=Math.max(radius/1000,.0001);camera.far=Math.max(distance*30,100);camera.updateProjectionMatrix();orbit.minDistance=radius*.06;orbit.maxDistance=distance*15;orbit.update();programmatic.current=false;onModeChange?.("automatic");observe();
  },[get,observe,onModeChange,interaction]);
  useEffect(()=>{
    const {camera,gl}=get(),orbit=new OrbitControls(camera,gl.domElement);controls.current=orbit;interaction.registerCamera(orbit,()=>{programmatic.current=true;stopMomentum(orbit);programmatic.current=false;});orbit.enableDamping=true;
    const start=()=>{interacting.current=true;},end=()=>{interacting.current=false;programmatic.current=true;stopMomentum(orbit);programmatic.current=false;observe();},change=()=>{if(interacting.current&&!programmatic.current&&automatic.current){automatic.current=false;onModeChange?.("manual");}observe();};
    orbit.addEventListener("start",start);orbit.addEventListener("end",end);orbit.addEventListener("change",change);
    const rendered=renderedBounds();fit(rendered?unionViewBounds(latest.current.bounds,rendered):latest.current.bounds,true);
    return()=>{orbit.removeEventListener("start",start);orbit.removeEventListener("end",end);orbit.removeEventListener("change",change);interaction.cancel?.();orbit.dispose();controls.current=null;interaction.unregisterCamera(orbit);};
  },[get,fit,observe,onModeChange,renderedBounds,interaction]);
  useEffect(()=>{
    if(!automatic.current)return;const next=unionViewBounds(envelope.current,bounds);
    // Automatic motion framing expands; it does not bounce back on reassembly.
    // Fit model deliberately starts a fresh frame around the current display.
    if(!sameViewBounds(next,envelope.current))fit(next);
  },[bounds,fit]);
  useEffect(()=>{
    const orbit=controls.current;if(!orbit||interaction.dragging||size.width<=0||size.height<=0)return;
    const before=previousSize.current;previousSize.current={width:size.width,height:size.height};
    if(!before.width||!before.height){fit(envelope.current,true);return;}
    programmatic.current=true;stopMomentum(orbit);
    const {camera}=get(),direction=camera.position.clone().sub(orbit.target).normalize().toArray() as SceneVector,fov=camera instanceof PerspectiveCamera?camera.fov:40;
    const nextFit=projectedModelDistance(envelope.current,fov,size.width,size.height,direction);
    camera.position.sub(orbit.target).multiplyScalar(nextFit/fittedDistance.current).add(orbit.target);fittedDistance.current=nextFit;orbit.maxDistance=nextFit*15;camera.far=Math.max(camera.far,nextFit*30);camera.updateProjectionMatrix();orbit.update();programmatic.current=false;observe();
  },[size.width,size.height,get,fit,observe,interaction]);
  useEffect(()=>{if(handledFit.current===fitRequest.serial)return;handledFit.current=fitRequest.serial;const target=fitRequest.selectionOnly?latest.current.selectedBounds:latest.current.bounds;if(!target)return;const rendered=renderedBounds(fitRequest.selectionOnly);fit(rendered?unionViewBounds(target,rendered):target);},[fitRequest,fit,renderedBounds]);
  useEffect(()=>{if(handledReset.current===resetKey)return;handledReset.current=resetKey;const rendered=renderedBounds();fit(rendered?unionViewBounds(latest.current.bounds,rendered):latest.current.bounds,true);},[resetKey,fit,renderedBounds]);
  useFrame(()=>{if(!interaction.dragging)controls.current?.update();});
  return null;
}
