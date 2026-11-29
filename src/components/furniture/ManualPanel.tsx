"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture } from "three";
import type { PreviewPanel } from "./viewerGeometry";
import { manualSceneOffset, ZERO_MANUAL_OFFSET } from "./manualInspection";
import type { ManualOffset } from "./manualInspection";
import PanelObject from "./PanelObject";

function AxisLetter({ letter, color, position }: { letter: string; color: string; position: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#ffffff"; context.beginPath(); context.arc(32, 32, 29, 0, Math.PI * 2); context.fill();
    context.fillStyle = color; context.font = "bold 42px Arial"; context.textAlign = "center"; context.textBaseline = "middle"; context.fillText(letter, 32, 34);
    return new CanvasTexture(canvas);
  }, [letter, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <sprite position={position} scale={[.045, .045, .045]} renderOrder={1001} raycast={() => {}}><spriteMaterial map={texture} depthTest={false} depthWrite={false} /></sprite>;
}

/** Independent child of world-aligned animated translations. Never written by useFrame. */
export default function ManualPanel({ panel, selected, indicator, offset = ZERO_MANUAL_OFFSET, onSelect }: {
  panel: PreviewPanel; selected: boolean; indicator: boolean; offset?: ManualOffset; onSelect: (ids: string[]) => void;
}) {
  return <group name={`manual-inspection:${panel.component.id}`} position={manualSceneOffset(offset)} userData={{ manualOccurrenceId: panel.component.id, visualOnly: true }}>
    <PanelObject panel={panel} selected={selected} onSelect={onSelect} />
    {indicator && <group position={panel.center} name="inspection-world-axes">
      <axesHelper args={[.15]} renderOrder={1000} raycast={() => {}}><lineBasicMaterial vertexColors depthTest={false} depthWrite={false} /></axesHelper>
      <AxisLetter letter="X" color="#ba2532" position={[.18, 0, 0]} />
      <AxisLetter letter="Y" color="#157341" position={[0, .18, 0]} />
      <AxisLetter letter="Z" color="#245ac5" position={[0, 0, .18]} />
    </group>}
  </group>;
}
