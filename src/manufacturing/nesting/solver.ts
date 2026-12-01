import { compareManufacturingText as compare } from "../canonical";
import type { CutNode, Diagnostic, Orientation, PlanningJob, PlanningResult, PlanningSheet, Rect, ResolvedPlanningCandidate } from "./contracts";
import { SOLVER_VERSION, PlanningInputError } from "./contracts";
import { assertCurrentPlanningJob } from "./job";
import type { PlanningJobInputs } from "./job";
import { diagnostic, usable } from "./constraints";
import { layoutMetrics, sheetMetrics } from "./metrics";
import { validatePlanningResult } from "./validator";
import { mmAdd, mmSubtract } from "./arithmetic";

/** A strictly smaller leftover must accommodate a full separating kerf. No
 * epsilon expands fit and no trailing kerf is added on an exact-fit side. */
function fits(r: Rect, o: Orientation, kerf: number): boolean {
  return o.width <= r.width && o.height <= r.height &&
    (o.width === r.width || mmSubtract(r.width, o.width) >= kerf) && (o.height === r.height || mmSubtract(r.height, o.height) >= kerf);
}
function isolate(sheet: PlanningSheet, node: CutNode, o: Orientation, occurrenceId: string, kerf: number, verticalFirst: boolean): CutNode {
  let leaf = node;
  for (const axis of verticalFirst ? ["x", "y"] as const : ["y", "x"] as const) {
    const size = axis === "x" ? o.width : o.height, parentSize = axis === "x" ? leaf.rect.width : leaf.rect.height;
    if (size === parentSize) continue;
    const position = mmAdd(leaf.rect[axis], size);
    const first: CutNode = { id: `${sheet.id}/n${sheet.nodes.length}`, parentId: leaf.id, kind: "residual", rect: { ...leaf.rect, ...(axis === "x" ? { width: size } : { height: size }) } };
    const remaining = mmSubtract(mmSubtract(parentSize, size), kerf);
    const second: CutNode | null = remaining === 0 ? null : { id: `${sheet.id}/n${sheet.nodes.length + 1}`, parentId: leaf.id, kind: "residual",
      rect: { ...leaf.rect, [axis]: mmAdd(position, kerf), ...(axis === "x" ? { width: remaining } : { height: remaining }) } };
    const cut: CutNode = { id: leaf.id, parentId: leaf.parentId, rect: leaf.rect, kind: "cut", axis, position, kerf, children: [first.id, second?.id ?? null] };
    sheet.nodes[sheet.nodes.indexOf(leaf)] = cut;
    sheet.cutOrder.push(cut.id);
    sheet.nodes.push(first);
    if (second) sheet.nodes.push(second);
    leaf = first;
  }
  const part: CutNode = { id: leaf.id, parentId: leaf.parentId, rect: leaf.rect, kind: "component", occurrenceId };
  sheet.nodes[sheet.nodes.indexOf(leaf)] = part;
  return part;
}
function order(candidates: ResolvedPlanningCandidate[], strategy: number) {
  const score = (c: ResolvedPlanningCandidate) => {
    const b = c.candidate.cuttingBlankMm;
    return [b.u * b.v, Math.max(b.u, b.v), b.u, b.v][Math.floor(strategy / 2)];
  };
  return [...candidates].sort((a, b) => score(b) - score(a) || compare(a.occurrenceId, b.occurrenceId));
}
function superior(a: PlanningResult, b: PlanningResult): boolean {
  // Demand first, sheet count, actual blank area, raw waste, cut simplicity.
  const objectives = (r: PlanningResult) => [-r.metrics.placed, r.metrics.sheets, -r.metrics.placedArea, r.metrics.rawArea - r.metrics.placedArea, r.sheets.reduce((n, s) => n + s.cutOrder.length, 0)];
  const x = objectives(a), y = objectives(b);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i];
  return compare(a.search.strategy, b.search.strategy) < 0;
}
/** Pure, serializable worker-ready boundary. Revalidates the full current input
 * capture, not an eligibility-shaped flag. No wall-clock-dependent search. */
export function solvePlanningJob(job: PlanningJob, current: PlanningJobInputs): PlanningResult {
  assertCurrentPlanningJob(job, current);
  let work = 0, attempted = 0, limitReached = false, best: PlanningResult | null = null;
  const max = job.settings.limits;
  for (let strategy = 0; strategy < max.strategies; strategy++) {
    const sheets: PlanningSheet[] = [], unplaced: PlanningResult["unplaced"] = [];
    const verticalFirst = strategy % 2 === 0;
    const candidates = order(job.included, strategy);
    for (let ci = 0; ci < candidates.length; ci++) {
      const c = candidates[ci], stock = job.stocks.find(s => s.identity.id === c.stockId)!;
      let reason: Diagnostic | null = null;
      if (ci >= max.maxComponents || work >= max.maxWork) { limitReached = true; reason = diagnostic("solver-limit", c.occurrenceId, "Explicit component/work limit reached.", "heuristic"); }
      const region = usable(stock, job.settings);
      if (!reason && !c.orientations.some(o => o.width <= region.width && o.height <= region.height)) {
        const b = c.candidate.cuttingBlankMm;
        const anyRotationFits = b.u <= region.width && b.v <= region.height || b.v <= region.width && b.u <= region.height;
        reason = diagnostic(anyRotationFits ? "grain-prevents-fit" : "blank-too-large", c.occurrenceId, anyRotationFits ? "Grain/reviewed rotation policy prevents fitting the selected usable stock." : "Calculated blank exceeds the selected usable sheet in every rectangular orientation.", "proven-for-selected-stock");
      }
      let choice: { sheet: PlanningSheet; leaf: CutNode; o: Orientation; waste: number } | null = null;
      if (!reason) {
        const scan = (sheet: PlanningSheet) => {
          for (const leaf of sheet.nodes) if (leaf.kind === "residual") {
            for (const o of c.orientations) {
              if (work >= max.maxWork) { limitReached = true; return; }
              work++;
              if (!fits(leaf.rect, o, job.settings.kerf)) continue;
              const waste = leaf.rect.width * leaf.rect.height - o.width * o.height;
              if (!choice || waste < choice.waste) choice = { sheet, leaf, o, waste };
            }
          }
        };
        for (const sheet of sheets) if (sheet.stockId === c.stockId && work < max.maxWork) scan(sheet);
        if (!choice && work < max.maxWork) {
          const count = sheets.filter(s => s.stockId === c.stockId).length;
          if (sheets.length >= max.maxSheets) { limitReached = true; reason = diagnostic("solver-limit", c.occurrenceId, "Explicit planning sheet limit reached.", "heuristic"); }
          else if (stock.availability.mode === "finite" && count >= stock.availability.quantity) reason = diagnostic("insufficient-stock", c.occurrenceId, "Finite selected stock quantity exhausted by this heuristic; another arrangement may fit.", stock.availability.quantity === 0 ? "proven-for-selected-stock" : "heuristic");
          else {
            const id = `sheet-${sheets.length + 1}`, rootId = `${id}/n0`;
            const sheet: PlanningSheet = { id, stockId: c.stockId, rootId, nodes: [{ id: rootId, parentId: null, kind: "residual", rect: region }], cutOrder: [], placements: [] };
            scan(sheet);
            if (choice) sheets.push(sheet);
          }
        }
      }
      // TS does not track writes in the scan closure.
      const found = choice as { sheet: PlanningSheet; leaf: CutNode; o: Orientation; waste: number } | null;
      if (found) {
        const { sheet, leaf, o } = found, node = isolate(sheet, leaf, o, c.occurrenceId, job.settings.kerf, verticalFirst), p = c.candidate;
        sheet.placements.push({ ...o, sheetId: sheet.id, stockId: c.stockId, occurrenceId: c.occurrenceId, variantId: p.variantId, blank: { ...p.cuttingBlankMm }, x: node.rect.x, y: node.rect.y,
          faceConstraints: structuredClone(p.physicalRequirements.faces), activeFace: "a", frame: structuredClone(p.frame), processPin: p.processPin, rulePins: p.rulePins,
          appliedSourceIdentity: p.appliedSourceIdentity, inputFingerprint: p.inputFingerprint, leafId: node.id, status: "planning-only" });
      } else unplaced.push({ occurrenceId: c.occurrenceId, diagnostics: [reason ?? diagnostic(work >= max.maxWork ? "solver-limit" : "heuristic-unplaced", c.occurrenceId, work >= max.maxWork ? "Explicit search work limit reached." : "Current guillotine heuristic found no feasible separating placement; global infeasibility is not proven.", "heuristic")] });
    }
    attempted++;
    const placed = sheets.reduce((n, s) => n + s.placements.length, 0);
    const result: PlanningResult = { kind: "planning-nesting-result", status: "validated-planning-only", binding: job.binding, solverVersion: SOLVER_VERSION, scope: job.scope, sheets, unplaced,
      reconciliation: { total: job.demand.length, included: job.included.length, blocked: job.blocked.length, excluded: job.demand.filter(d => d.disposition === "explicitly-excluded").length, placed, unplaced: unplaced.length },
      metrics: layoutMetrics(job, sheets, unplaced.length), perSheet: sheets.map(s => ({ sheetId: s.id, metrics: sheetMetrics(job, s) })),
      search: { strategy: `${["area", "max-span", "physical-u", "physical-v"][Math.floor(strategy / 2)]}/${verticalFirst ? "vertical-first" : "horizontal-first"}`, attempted, work, limitReached, optimality: "not-proven" },
      manufacturingReady: false, productionEligible: false, trustedProductionItems: [] };
    const validation = validatePlanningResult(job, result);
    if (!validation.valid) throw new PlanningInputError(validation.diagnostics);
    if (!best || superior(result, best)) best = result;
    if (work >= max.maxWork || job.included.length > max.maxComponents) { limitReached = true; break; }
  }
  if (!best) throw new PlanningInputError([diagnostic("invalid-layout", null, "No independently validated strategy result exists.")]);
  best.search = { ...best.search, attempted, work, limitReached };
  return best;
}
