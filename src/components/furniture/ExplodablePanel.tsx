"use client";

import type { Group } from "three";
import type { PreviewPanel } from "./viewerGeometry";
import ManualPanel from "./ManualPanel";
import type { ManualOffsets } from "./manualInspection";
import { manualOffsetFor } from "./manualInspection";

export default function ExplodablePanel({ panel, visible, selected, register, onSelect, manualOffsets, inspectionActive }: {
  panel: PreviewPanel; visible: boolean; selected: boolean; manualOffsets: ManualOffsets; inspectionActive: boolean;
  register: (id: string, node: Group | null) => void; onSelect: (ids: string[]) => void;
}) {
  return (
    <group ref={node => register(panel.component.id, node)} name={`panel-explosion:${panel.component.id}`} userData={{ componentId: panel.component.id, visualOnly: true }}>
      {visible && <ManualPanel panel={panel} selected={selected} indicator={selected && inspectionActive} offset={manualOffsetFor(manualOffsets, panel.component.id)} onSelect={onSelect} />}
    </group>
  );
}
