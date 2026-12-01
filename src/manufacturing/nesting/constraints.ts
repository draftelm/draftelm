import { manufacturingFingerprint as fingerprint } from "../canonical";
import type { PlanningCandidate } from "../dimensions/planning";
import type { Diagnostic, Orientation, PlanningConstraintReview, PlanningSettings, PlanningStock } from "./contracts";
import { mmSubtract } from "./arithmetic";

export function diagnostic(code: Diagnostic["code"], occurrenceId: string | null, message: string, certainty: Diagnostic["certainty"] = "input-blocked"): Diagnostic {
  return { code, occurrenceId, message, certainty, action: code === "solver-limit" ? "Increase the explicit work limit or reduce the planning scope." : "Review the named applied requirement or selected stock/settings, then recompute." };
}
export function usable(stock: PlanningStock, settings: PlanningSettings) {
  return { x: settings.trim.left, y: settings.trim.top, width: mmSubtract(mmSubtract(stock.sheetU, settings.trim.left), settings.trim.right), height: mmSubtract(mmSubtract(stock.sheetV, settings.trim.top), settings.trim.bottom) };
}
/** Geometric orientation is about signed physical U/V, independent of world
 * frame signs. Face A remains up. 90° is clockwise in Y-down sheet space. */
export function orientations(c: PlanningCandidate, review: PlanningConstraintReview, stock: PlanningStock, settings: PlanningSettings): Orientation[] {
  const result: Orientation[] = [];
  for (const rotation of [0, 90] as const) {
    if (!review.rotations.includes(rotation) || (rotation === 90 && settings.rotation === "zero-only")) continue;
    if (c.allowedRotations.state === "known" && !c.allowedRotations.value.includes(rotation)) continue;
    const u = rotation === 0 ? "+x" : "+y", v = rotation === 0 ? "+y" : "-x";
    const g = c.grain;
    const grainVector = g.direction === "non-directional" ? null : g.direction === "longitudinal" ? u : v;
    const grainAxis = grainVector === null ? "non-directional" : grainVector.endsWith("x") ? "x" : "y";
    let grainSense: Orientation["grainSense"] = g.direction === "non-directional" ? "either" : g.sense;
    if (grainVector?.startsWith("-") && grainSense !== "either") grainSense = grainSense === "positive" ? "negative" : "positive";
    const stockAxis = stock.grainAxis === "u" ? "x" : stock.grainAxis === "v" ? "y" : "non-directional";
    if (grainAxis !== "non-directional" && (grainAxis !== stockAxis || (grainSense !== "either" && stock.grainSense !== "either" && grainSense !== stock.grainSense))) continue;
    const so = c.physicalRequirements.stockOrientation;
    if (so.status !== "unassigned" && so.value.kind === "directional") {
      const vector = so.value.along === "u" ? u : v;
      if ((vector.endsWith("x") ? "x" : "y") !== stockAxis || (!so.value.reversalAllowed && vector.startsWith("-"))) continue;
    }
    const e = c.frame.edges;
    result.push({ rotation, width: rotation === 0 ? c.cuttingBlankMm.u : c.cuttingBlankMm.v, height: rotation === 0 ? c.cuttingBlankMm.v : c.cuttingBlankMm.u,
      grainAxis, grainSense, physicalAxes: { u, v, originCorner: rotation === 0 ? "top-left" : "top-right" },
      physicalEdges: rotation === 0 ? { left: e["u-min"].edgeId, right: e["u-max"].edgeId, top: e["v-min"].edgeId, bottom: e["v-max"].edgeId }
        : { left: e["v-max"].edgeId, right: e["v-min"].edgeId, top: e["u-min"].edgeId, bottom: e["u-max"].edgeId } });
  }
  return result;
}
export function candidateDiagnostics(c: PlanningCandidate, review: PlanningConstraintReview, stock: PlanningStock): Diagnostic[] {
  const id = c.exactOccurrenceIds[0], errors: Diagnostic[] = [];
  const add = (code: Diagnostic["code"], message: string) => errors.push(diagnostic(code, id, message));
  if (fingerprint(c.material) !== fingerprint(stock.material)) add("material-mismatch", "Selected stock does not match the complete applied material product/version pin.");
  if (c.rawStockThicknessMm !== stock.thickness || c.cuttingBlankMm.t !== stock.thickness) add("thickness-mismatch", "Selected stock thickness differs from the calculated raw blank thickness.");
  if (c.requiredStock.state === "known") {
    const s = c.requiredStock.value;
    if (fingerprint(s.identity) !== fingerprint(stock.identity) || fingerprint(s.material) !== fingerprint(stock.material) || s.rawThicknessMm !== stock.thickness || s.grainAlong !== stock.grainAxis) add("material-mismatch", "Stock selection conflicts with the established exact stock requirement.");
  }
  const p = c.physicalRequirements;
  if (p.grainMatching.status === "unassigned") add("unresolved-constraints", "Applied grain matching is unresolved.");
  else if (p.grainMatching.value.kind === "specified") add("continuous-grain-unsupported", "Continuous/matched grain registration is unsupported by this solver.");
  if (p.stockOrientation.status === "unassigned") add("unresolved-constraints", "Applied physical stock orientation is unresolved.");
  if (p.otherRequirements.status === "unassigned") add("unsupported-process", "Additional applied manufacturing requirements are unresolved.");
  else if (p.otherRequirements.value.length) add("unsupported-process", "Additional applied operations/constraints have no solver implementation.");
  if (review.activeFace !== "a" || (c.faceConstraint.state === "known" && c.faceConstraint.value.active !== "a")) add("unsupported-face", "Only physical Face A up is supported; no flipping or mirroring is permitted.");
  for (const key of ["a", "b"] as const) {
    const f = p.faces.find(f => f.faceId === c.frame.faces[key]);
    if (!f || f.requirements.status === "unassigned") { add("unsupported-face", `Physical Face ${key.toUpperCase()} requirements are unresolved.`); continue; }
    const need = f.requirements.value, have = stock.faces[key];
    if ((need.decorative && !have.decorative) || (need.reverse && !have.reverse) || (need.visibleInService && !have.visibleInService) || need.goodFaceRequirements.some(n => !have.goodFaceRequirements.some(h => fingerprint(n) === fingerprint(h)))) add("unsupported-face", `Selected stock cannot establish physical Face ${key.toUpperCase()} requirements.`);
  }
  return errors;
}
