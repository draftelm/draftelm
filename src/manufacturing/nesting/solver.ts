import { compareManufacturingText as compare } from "../canonical";
import type { CutNode, Diagnostic, Orientation, PlanningJob, PlanningResult, PlanningSheet, Rect, ResolvedPlanningCandidate } from "./contracts";
import { SOLVER_VERSION, PlanningInputError } from "./contracts";
import { assertCurrentPlanningJob, jobBinding, validateSettings } from "./job";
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
    sheet.nodes[Number(leaf.id.slice(leaf.id.lastIndexOf("/n") + 2))] = cut;
    sheet.cutOrder.push(cut.id);
    sheet.nodes.push(first);
    if (second) sheet.nodes.push(second);
    leaf = first;
  }
  const part: CutNode = { id: leaf.id, parentId: leaf.parentId, rect: leaf.rect, kind: "component", occurrenceId };
  sheet.nodes[Number(leaf.id.slice(leaf.id.lastIndexOf("/n") + 2))] = part;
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
export interface SolverProgress { stage: "strategy" | "validation" | "selection" | "completed"; strategy: number; strategies: number; work: number }
export interface SolveOptions { onProgress?: (event: SolverProgress) => void; onMeasure?: (stage: "strategy" | "validation" | "selection" | "cut-tree" | "materialisation", strategy: number, milliseconds: number) => void }
export function solvePlanningJob(job: PlanningJob, current: PlanningJobInputs, options: SolveOptions = {}): PlanningResult {
  assertCurrentPlanningJob(job, current);
  return solveCapturedPlanningJob(job, options);
}
/** Isolated capture execution. Live-source acceptance is the owner's separate
 * boundary. Worker origin is never approval and never proof of currency. */
export function solveCapturedPlanningJob(job: PlanningJob, options: SolveOptions = {}): PlanningResult {
  const errors = validateSettings(job.settings, job.stocks);
  if (errors.length || job.binding !== jobBinding(job)) throw new PlanningInputError(errors.length ? errors : [diagnostic("invalid-layout", null, "Invalid job binding.")]);
  let work = 0, attempted = 0, limitReached = false, best: PlanningResult | null = null;
  const max = job.settings.limits;
  const stockById = new Map(job.stocks.map(s=>[s.identity.id,s]));
  const regions = new Map(job.stocks.map(s=>[s.identity.id,usable(s,job.settings)]));
  for (let strategy = 0; strategy < max.strategies; strategy++) {
    options.onProgress?.({stage:"strategy", strategy:strategy+1, strategies:max.strategies, work});
    const started = performance.now();
    let cutTreeMs=0, materialisationMs=0;
    const sheets: PlanningSheet[] = [], unplaced: PlanningResult["unplaced"] = [];
    const freeLeaves = new Map<PlanningSheet, CutNode[]>();
    const stockSheets = new Map<string, PlanningSheet[]>();
    const verticalFirst = strategy % 2 === 0;
    const candidates = order(job.included, strategy);
    for (let ci = 0; ci < candidates.length; ci++) {
      const c = candidates[ci], stock = stockById.get(c.stockId)!;
      let reason: Diagnostic | null = null;
      if (ci >= max.maxComponents || work >= max.maxWork) { limitReached = true; reason = diagnostic("solver-limit", c.occurrenceId, "Explicit component/work limit reached.", "heuristic"); }
      const region = regions.get(c.stockId)!;
      if (!reason && !c.orientations.some(o => o.width <= region.width && o.height <= region.height)) {
        const b = c.candidate.cuttingBlankMm;
        const anyRotationFits = b.u <= region.width && b.v <= region.height || b.v <= region.width && b.u <= region.height;
        reason = diagnostic(anyRotationFits ? "grain-prevents-fit" : "blank-too-large", c.occurrenceId, anyRotationFits ? "Grain/reviewed rotation policy prevents fitting the selected usable stock." : "Calculated blank exceeds the selected usable sheet in every rectangular orientation.", "proven-for-selected-stock");
      }
      let choice: { sheet: PlanningSheet; leaf: CutNode; o: Orientation; waste: number } | null = null;
      if (!reason) {
        const scan = (sheet: PlanningSheet) => {
          for (const leaf of freeLeaves.get(sheet)!) {
            for (const o of c.orientations) {
              if (work >= max.maxWork) { limitReached = true; return; }
              work++;
              if (!fits(leaf.rect, o, job.settings.kerf)) continue;
              const waste = leaf.rect.width * leaf.rect.height - o.width * o.height;
              if (!choice || waste < choice.waste) choice = { sheet, leaf, o, waste };
            }
          }
        };
        for (const sheet of stockSheets.get(c.stockId) ?? []) if (work < max.maxWork) scan(sheet);
        if (!choice && work < max.maxWork) {
          const count = stockSheets.get(c.stockId)?.length ?? 0;
          if (sheets.length >= max.maxSheets) { limitReached = true; reason = diagnostic("solver-limit", c.occurrenceId, "Explicit planning sheet limit reached.", "heuristic"); }
          else if (stock.availability.mode === "finite" && count >= stock.availability.quantity) reason = diagnostic("insufficient-stock", c.occurrenceId, "Finite selected stock quantity exhausted by this heuristic; another arrangement may fit.", stock.availability.quantity === 0 ? "proven-for-selected-stock" : "heuristic");
          else {
            const id = `sheet-${sheets.length + 1}`, rootId = `${id}/n0`;
            const sheet: PlanningSheet = { id, stockId: c.stockId, rootId, nodes: [{ id: rootId, parentId: null, kind: "residual", rect: { ...region } }], cutOrder: [], placements: [] };
            freeLeaves.set(sheet, sheet.nodes.slice());
            scan(sheet);
            if (choice) { sheets.push(sheet); const group=stockSheets.get(c.stockId)??[];group.push(sheet);stockSheets.set(c.stockId,group); }
            else freeLeaves.delete(sheet);
          }
        }
      }
      // TS does not track writes in the scan closure.
      const found = choice as { sheet: PlanningSheet; leaf: CutNode; o: Orientation; waste: number } | null;
      if (found) {
        const treeStarted=options.onMeasure?performance.now():0;
        const { sheet, leaf, o } = found, oldLength = sheet.nodes.length, node = isolate(sheet, leaf, o, c.occurrenceId, job.settings.kerf, verticalFirst), p = c.candidate;
        const materialisationStarted=options.onMeasure?performance.now():0;
        cutTreeMs+=materialisationStarted-treeStarted;
        freeLeaves.set(sheet, [...freeLeaves.get(sheet)!.filter(n=>n!==leaf), ...sheet.nodes.slice(oldLength).filter(n=>n.kind==="residual")]);
        sheet.placements.push({ ...o, sheetId: sheet.id, stockId: c.stockId, occurrenceId: c.occurrenceId, variantId: p.variantId, blank: { ...p.cuttingBlankMm }, x: node.rect.x, y: node.rect.y,
          faceConstraints: p.physicalRequirements.faces, activeFace: "a", frame: p.frame, processPin: p.processPin, rulePins: p.rulePins,
          appliedSourceIdentity: p.appliedSourceIdentity, inputFingerprint: p.inputFingerprint, leafId: node.id, status: "planning-only" });
        if(options.onMeasure)materialisationMs+=performance.now()-materialisationStarted;
      } else unplaced.push({ occurrenceId: c.occurrenceId, diagnostics: [reason ?? diagnostic(work >= max.maxWork ? "solver-limit" : "heuristic-unplaced", c.occurrenceId, work >= max.maxWork ? "Explicit search work limit reached." : "Current guillotine heuristic found no feasible separating placement; global infeasibility is not proven.", "heuristic")] });
    }
    attempted++;
    const placed = sheets.reduce((n, s) => n + s.placements.length, 0);
    const result: PlanningResult = { kind: "planning-nesting-result", status: "validated-planning-only", binding: job.binding, solverVersion: SOLVER_VERSION, scope: job.scope, sheets, unplaced,
      reconciliation: { total: job.demand.length, included: job.included.length, blocked: job.blocked.length, excluded: job.demand.filter(d => d.disposition === "explicitly-excluded").length, placed, unplaced: unplaced.length },
      metrics: layoutMetrics(job, sheets, unplaced.length), perSheet: sheets.map(s => ({ sheetId: s.id, metrics: sheetMetrics(job, s) })),
      search: { strategy: `${["area", "max-span", "physical-u", "physical-v"][Math.floor(strategy / 2)]}/${verticalFirst ? "vertical-first" : "horizontal-first"}`, attempted, work, limitReached, optimality: "not-proven" },
      manufacturingReady: false, productionEligible: false, trustedProductionItems: [] };
    options.onMeasure?.("cut-tree",strategy+1,cutTreeMs);
    options.onMeasure?.("materialisation",strategy+1,materialisationMs);
    options.onMeasure?.("strategy", strategy+1, performance.now()-started);
    options.onProgress?.({stage:"validation", strategy:strategy+1, strategies:max.strategies, work});
    const validationStarted = performance.now();
    const validation = validatePlanningResult(job, result);
    options.onMeasure?.("validation", strategy+1, performance.now()-validationStarted);
    if (!validation.valid) throw new PlanningInputError(validation.diagnostics);
    options.onProgress?.({stage:"selection", strategy:strategy+1, strategies:max.strategies, work});
    const selectionStarted = performance.now();
    if (!best || superior(result, best)) best = result;
    options.onMeasure?.("selection", strategy+1, performance.now()-selectionStarted);
    if (work >= max.maxWork || job.included.length > max.maxComponents) { limitReached = true; break; }
  }
  if (!best) throw new PlanningInputError([diagnostic("invalid-layout", null, "No independently validated strategy result exists.")]);
  best.search = { ...best.search, attempted, work, limitReached };
  options.onProgress?.({stage:"completed", strategy:attempted, strategies:max.strategies, work});
  return best;
}
