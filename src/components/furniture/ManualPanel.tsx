"use client";

import type { PreviewPanel } from "./viewerGeometry";
import { manualSceneOffset, ZERO_MANUAL_OFFSET } from "./manualInspection";
import type { ManualOffset } from "./manualInspection";
import PanelObject from "./PanelObject";

/** Independent child of world-aligned animated translations. Never written by useFrame. */
export default function ManualPanel({ panel, selected, offset = ZERO_MANUAL_OFFSET, onSelect }: {
  panel: PreviewPanel; selected: boolean; offset?: ManualOffset; onSelect: (ids: string[]) => void;
}) {
  return <group name={`manual-inspection:${panel.component.id}`} position={manualSceneOffset(offset)} userData={{ manualOccurrenceId: panel.component.id, visualOnly: true }}>
    <PanelObject panel={panel} selected={selected} onSelect={onSelect} />

  </group>;
}
