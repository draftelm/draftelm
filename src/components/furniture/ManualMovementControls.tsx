"use client";

import { useState } from "react";
import type { PreviewPanel } from "./viewerGeometry";
import { MANUAL_AXES, MANUAL_OFFSET_LIMIT_MM, parseManualOffset } from "./manualInspection";
import type { ManualOffset } from "./manualInspection";

export default function ManualMovementControls({ panels, labels, selectedIds, offset, movedCount, status, onSelect, onSet, onResetSelected, onResetAll }: {
  panels: PreviewPanel[]; labels: Record<string, string>; selectedIds: string[]; offset: ManualOffset; movedCount: number; status: string;
  onSelect: (ids: string[]) => void; onSet: (value: ManualOffset) => void; onResetSelected: () => void; onResetAll: () => void;
}) {
  const selected = selectedIds.length === 1 ? panels.find(p => p.component.id === selectedIds[0]) : undefined;
  const [draft, setDraft] = useState(() => ({ offset, values: { xMm: String(offset.xMm), yMm: String(offset.yMm), zMm: String(offset.zMm) } }));
  const [error, setError] = useState(false);
  if (draft.offset !== offset) {
    setDraft({ offset, values: { xMm: String(offset.xMm), yMm: String(offset.yMm), zMm: String(offset.zMm) } });
    setError(false);
  }
  const values = draft.values;
  return <section aria-label="Manual component movement" className="manual-movement-controls">
    <p>Drag a labelled X / Y / Z axis. Collapse controls for more space; close or switch tools to leave Move.</p>
    <p className="manual-inspection-notice"><strong>Visual inspection only</strong> · session positions.</p>
    <label>Physical component<select aria-label="Move exact physical component" title={selected ? labels[selected.component.id] : "Choose one physical panel"} value={selected?.component.id ?? ""} onChange={e => onSelect(e.target.value ? [e.target.value] : [])}>
      <option value="">{selectedIds.length > 1 ? "Choose one panel from the selection" : "No component selected"}</option>
      {panels.map(p => <option key={p.component.id} value={p.component.id}>{labels[p.component.id]}</option>)}
    </select></label>
    {!selected && <p>{selectedIds.length > 1 ? "Multiple panels selected. Choose one exact physical component to move." : "No component selected. Pick a panel in the model, assembly tree or BOM."}</p>}
    <form noValidate onSubmit={e => { e.preventDefault(); const value = parseManualOffset(values); setError(!value); if (value && selected) onSet(value); }}>
      <fieldset disabled={!selected} aria-describedby="manual-movement-policy">
        <legend>World displacement · mm</legend>
        <div className="manual-axis-inputs">{MANUAL_AXES.map((axis, i) => <label key={axis} data-axis={axis[0]} htmlFor={`manual-${axis}`}><span>{["X right", "Y up", "Z rearward"][i]}</span><input id={`manual-${axis}`} aria-label={`${axis[0].toUpperCase()} displacement (mm)`} aria-invalid={error} aria-describedby={error ? "manual-movement-error" : undefined} type="text" inputMode="decimal" autoComplete="off" value={values[axis]} onChange={e => { setDraft(old => ({ ...old, values: { ...old.values, [axis]: e.target.value } })); setError(false); }} /></label>)}</div>
        {error && <p id="manual-movement-error" role="alert">Enter finite decimal millimetres between −{MANUAL_OFFSET_LIMIT_MM} and +{MANUAL_OFFSET_LIMIT_MM}. Last valid positions retained.</p>}
        <div className="manual-reset-actions"><button type="submit">Set XYZ offsets</button><button type="button" onClick={onResetSelected}>Reset selected component</button></div>
      </fieldset>
    </form>
    <div className="manual-reset-actions"><button type="button" disabled={!movedCount} onClick={onResetAll}>Reset all manual offsets</button><span>{movedCount} independently displaced panel{movedCount === 1 ? "" : "s"}</span></div>
    <p role="status">{status}</p>
    <details id="manual-movement-policy"><summary>Movement and reset behaviour</summary><p>Engineering, drawings and BOM are unchanged. Offsets add to the current explosion or drawer position. Explosion suspends drawer opening and restores saved openings on reassembly. Zero means no manual displacement. Resets here retain explosion, drawers, selection and camera. Reset assembly clears all presentation movement.</p><p>±{MANUAL_OFFSET_LIMIT_MM.toLocaleString("en-GB")} mm per world axis; this is a visual interaction bound. Fit includes visible displaced panels. New/Open and geometry changes clear offsets. Close tools to keep positions. Drag a labelled axis in the model to move one component; release to keep, Escape to cancel. End-on axes are hidden: orbit or use these fields. Mouse dragging is supported; use numeric movement on touch devices.</p></details>
  </section>;
}
