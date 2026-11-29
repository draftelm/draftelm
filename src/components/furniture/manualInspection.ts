import { SCENE_UNITS_PER_MM } from "./viewerGeometry";
import type { SceneVector } from "./viewerGeometry";

/** Visual interaction bound, not machine travel or a manufacturing constraint. */
export const MANUAL_OFFSET_LIMIT_MM = 10_000;
export const MANUAL_AXES = ["xMm", "yMm", "zMm"] as const;
export type ManualAxis = typeof MANUAL_AXES[number];
export type ManualOffset = Readonly<Record<ManualAxis, number>>;
export type ManualOffsets = Readonly<Record<string, ManualOffset>>;
export const ZERO_MANUAL_OFFSET: ManualOffset = Object.freeze({ xMm: 0, yMm: 0, zMm: 0 });
export const EMPTY_MANUAL_OFFSETS: ManualOffsets = Object.freeze({});
export interface ManualInspectionState { sourceRevision: string; offsets: ManualOffsets }

export function parseManualOffset(values: Readonly<Record<ManualAxis, string>>): ManualOffset | null {
  const numbers = MANUAL_AXES.map(axis => {
    const text = values[axis].trim();
    // Decimal keyboard input only: reject empty, hex, NaN and infinity explicitly.
    return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text) ? Number(text) : NaN;
  });
  if (numbers.some(n => !Number.isFinite(n) || Math.abs(n) > MANUAL_OFFSET_LIMIT_MM)) return null;
  return { xMm: numbers[0] || 0, yMm: numbers[1] || 0, zMm: numbers[2] || 0 };
}

export function manualOffsetFor(offsets: ManualOffsets, id: string): ManualOffset {
  return Object.prototype.hasOwnProperty.call(offsets, id) ? offsets[id] : ZERO_MANUAL_OFFSET;
}

/** Future gizmos must use this same checked, exact-occurrence command. */
export function setManualOffset(offsets: ManualOffsets, id: string, value: ManualOffset, availableIds: readonly string[]): ManualOffsets {
  if (!availableIds.includes(id) || MANUAL_AXES.some(axis => !Number.isFinite(value[axis]) || Math.abs(value[axis]) > MANUAL_OFFSET_LIMIT_MM)) return offsets;
  const next = { ...offsets };
  if (MANUAL_AXES.every(axis => value[axis] === 0)) delete next[id];
  else Object.defineProperty(next, id, { value: { ...value }, enumerable: true, configurable: true, writable: true });
  return next;
}

/** World X right, Y up, Z rearward; conversion occurs only at the display boundary. */
export function manualSceneOffset(offset: ManualOffset): SceneVector {
  return MANUAL_AXES.map(axis => offset[axis] * SCENE_UNITS_PER_MM) as SceneVector;
}

export function reconcileManualInspection(state: ManualInspectionState, sourceRevision: string, availableIds: readonly string[]): ManualInspectionState {
  if (state.sourceRevision !== sourceRevision) return { sourceRevision, offsets: EMPTY_MANUAL_OFFSETS };
  const entries = Object.entries(state.offsets).filter(([id]) => availableIds.includes(id));
  return entries.length === Object.keys(state.offsets).length ? state : { sourceRevision, offsets: Object.fromEntries(entries) };
}
