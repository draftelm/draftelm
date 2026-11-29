import type { Rect } from "./types";

/** Original internal conventions, in physical paper millimetres. No standards
 * conformity, printer scaling, machining or approval authority is implied. */
export const MANUFACTURING_PRESENTATION = Object.freeze({
  version: "manufacturing-presentation-1", margin: 10, bodyTop: 23,
  bodyBottom: 64, titleHeight: 37, noteBaselineFromBottom: 56,
  headingPitch: 3.8, notePitch: 3.2, sheetNoteSize: 2.5,
  dimensionClearance: 7, dimensionLanePitch: 3, annotationGap: 0.5,
});
export const PAPER_DIMENSIONS_MM = Object.freeze({
  A4: { width: 297, height: 210 }, A3: { width: 420, height: 297 },
  A2: { width: 594, height: 420 }, A1: { width: 841, height: 594 },
  // Architecture reference only. A0 is deliberately absent from SheetFormat/parser/UI.
  A0: { width: 1189, height: 841 },
});
export function manufacturingSheetRegions(page: { width: number; height: number }, extraTitleHeight = 0): { frame: Rect; drawing: Rect; title: Rect; notesY: number } {
  const p = MANUFACTURING_PRESENTATION, width = page.width - 2 * p.margin;
  return {
    frame: { x: p.margin, y: p.margin, width, height: page.height - 2 * p.margin },
    drawing: { x: p.margin, y: p.bodyTop, width, height: page.height - p.bodyTop - p.bodyBottom - extraTitleHeight },
    title: { x: p.margin, y: page.height - p.margin - p.titleHeight - extraTitleHeight, width, height: p.titleHeight + extraTitleHeight },
    notesY: page.height - p.noteBaselineFromBottom - extraTitleHeight,
  };
}
/** Metric drawing display only; no locale-dependent grouping or tolerance implied.
 * Preserve the established decimal point pending licensed policy verification.
 * Six-place cleanup is allowed only within floating-point calculation noise;
 * genuinely finer source precision must not silently become zero or a rounded size. */
export function formatManufacturingNumber(value: number): string {
  if (!Number.isFinite(value)) throw new Error("Drawing dimension must be finite.");
  const clean = Number(value.toFixed(6));
  const noise = Number.EPSILON * Math.abs(value) * 64;
  const printed = String(Math.abs(clean - value) <= noise ? clean : value);
  if (!/[eE]/.test(printed)) return printed;
  const [mantissa, exponent] = printed.split(/[eE]/), negative = mantissa.startsWith("-");
  const unsigned = negative ? mantissa.slice(1) : mantissa, digits = unsigned.replace(".", "");
  const point = (unsigned.indexOf(".") < 0 ? unsigned.length : unsigned.indexOf(".")) + Number(exponent);
  const decimal = point <= 0 ? `0.${"0".repeat(-point)}${digits}` : point >= digits.length ? digits + "0".repeat(point - digits.length) : `${digits.slice(0, point)}.${digits.slice(point)}`;
  return (negative ? "-" : "") + decimal;
}
