/** Independent geometry/partition checker: no optimiser or fits/isolate imports.
 * A layout is accepted only against its exact job and (at use time) live inputs. */
import { manufacturingFingerprint as fingerprint, equalManufacturingData } from "../canonical";
import type { CutNode, Diagnostic, PlanningJob, PlanningResult, Rect, Utilisation } from "./contracts";
import { SOLVER_VERSION } from "./contracts";
import { assertCurrentPlanningJob, jobBinding, validateSettings } from "./job";
import type { PlanningJobInputs } from "./job";
import { candidateDiagnostics, diagnostic, orientations, usable } from "./constraints";
import { mmAdd, mmSubtract } from "./arithmetic";

/** Binary64 reconstruction bounds only. Never used to admit overlapping parts
 * or enlarge stock/blank fit. No user-configurable manufacturing tolerance. */
const close = (a: number, b: number, terms = 1) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 16 * Number.EPSILON * Math.max(1, Math.abs(a), Math.abs(b)) * terms;
const sameRect = (a: Rect, b: Rect) => (["x", "y", "width", "height"] as const).every(k => a[k] === b[k]);
const validRect = (r: Rect) => [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0;
export interface LayoutValidation { valid: boolean; diagnostics: Diagnostic[] }
export function validatePlanningResult(job: PlanningJob, result: PlanningResult): LayoutValidation {
  const diagnostics: Diagnostic[] = [];
  const bad = (message: string, id: string | null = null) => diagnostics.push(diagnostic("invalid-layout", id, message));
  try {
    diagnostics.push(...validateSettings(job.settings, job.stocks));
    if (job.binding !== jobBinding(job) || result.binding !== job.binding) bad("Changed job/result source binding.");
    if (result.kind !== "planning-nesting-result" || result.status !== "validated-planning-only" || result.solverVersion !== SOLVER_VERSION || job.solverVersion !== SOLVER_VERSION || result.manufacturingReady !== false || result.productionEligible !== false || result.trustedProductionItems.length !== 0 || result.scope !== job.scope) bad("Invalid planning-only status/version/scope or attempted production promotion.");
    const expectedIds = [...job.assembly.candidates.map(c => c.exactOccurrenceIds[0]), ...job.assembly.excluded.map(e => e.occurrenceId)];
    const demandIds = job.demand.map(d => d.occurrenceId);
    if (new Set(demandIds).size !== demandIds.length || demandIds.length !== expectedIds.length || expectedIds.some(id => !demandIds.includes(id)) || job.demand.some(d => d.quantity !== 1) || job.demand.length !== job.assembly.demandedQuantity) bad("Project demand membership/quantity is missing or duplicated.");
    const included = new Map(job.included.map(c => [c.occurrenceId, c]));
    if (included.size !== job.included.length || job.demand.filter(d => d.disposition === "included").length !== included.size || job.included.some(c => !job.demand.some(d => d.occurrenceId === c.occurrenceId && d.disposition === "included"))) bad("Included demand partition does not reconcile.");
    if (new Set(job.blocked.map(b => b.occurrenceId)).size !== job.blocked.length || job.demand.filter(d => d.disposition === "blocked").length !== job.blocked.length || job.blocked.some(b => !b.diagnostics.length || !job.demand.some(d => d.occurrenceId === b.occurrenceId && d.disposition === "blocked"))) bad("Blocked demand partition does not reconcile.");
    if (job.demand.some(d => d.disposition === "explicitly-excluded" && !d.exclusionReason?.trim()) || job.scope !== (job.included.length === job.demand.length ? "complete-project" : "partial-project")) bad("Invalid explicit exclusion or partial-project scope.");
    for (const c of job.included) {
      const s = job.stocks.find(s => s.identity.id === c.stockId);
      const assembled = job.assembly.candidates.find(p => p.exactOccurrenceIds[0] === c.occurrenceId);
      if (!s || !assembled || assembled !== c.candidate && !equalManufacturingData(assembled, c.candidate)) { bad("Resolved candidate differs from the applied assembly.", c.occurrenceId); continue; }
      if (c.review.occurrenceId !== c.occurrenceId || c.review.appliedSourceIdentity !== job.appliedSourceIdentity || c.review.inputFingerprint !== c.candidate.inputFingerprint || c.review.stockId !== c.stockId) bad("Layout review does not match the current exact candidate/stock.", c.occurrenceId);
      diagnostics.push(...candidateDiagnostics(c.candidate, c.review, s));
      if (fingerprint(orientations(c.candidate, c.review, s, job.settings)) !== fingerprint(c.orientations)) bad("Altered grain/rotation constraint resolution.", c.occurrenceId);
    }
    const seen = new Set<string>(), sheetIds = new Set<string>(), counts = new Map<string, number>();
    const totals = { rawArea: 0, usableArea: 0, placedArea: 0, trimArea: 0, kerfArea: 0, residualArea: 0 };
    const verifyMetrics = (m: Utilisation, a: typeof totals, sheets: number, placed: number, unplaced: number, terms: number) => {
      for (const k of Object.keys(a) as (keyof typeof totals)[]) if (!close(m[k], a[k], terms)) bad(`Incorrect ${k} metric.`);
      if (!close(a.rawArea, a.trimArea + a.placedArea + a.kerfArea + a.residualArea, terms * 4) || !close(a.usableArea, a.placedArea + a.kerfArea + a.residualArea, terms * 4)) bad("Area conservation failed.");
      if (!close(m.rawUtilisation, a.rawArea ? a.placedArea / a.rawArea : 0) || !close(m.usableUtilisation, a.usableArea ? a.placedArea / a.usableArea : 0) || m.sheets !== sheets || m.placed !== placed || m.unplaced !== unplaced) bad("Incorrect utilisation denominator or placed/unplaced count.");
    };
    if (result.sheets.length > job.settings.limits.maxSheets) bad("Job sheet limit exceeded.");
    if (result.perSheet.length !== result.sheets.length || new Set(result.perSheet.map(s => s.sheetId)).size !== result.perSheet.length) bad("Per-sheet metric membership is invalid.");
    for (const sheet of result.sheets) {
      if (sheetIds.has(sheet.id)) bad("Duplicate sheet identity.");
      sheetIds.add(sheet.id);
      const stock = job.stocks.find(s => s.identity.id === sheet.stockId);
      if (!stock) { bad("Sheet references unconfigured stock."); continue; }
      counts.set(sheet.stockId, (counts.get(sheet.stockId) ?? 0) + 1);
      const region = usable(stock, job.settings), nodes = new Map(sheet.nodes.map(n => [n.id, n]));
      if (nodes.size !== sheet.nodes.length) bad("Duplicate cut-tree node identity.");
      const root = nodes.get(sheet.rootId);
      if (!root || root.parentId !== null || !sameRect(root.rect, region)) { bad("Cut-tree root is not the exact usable stock region."); continue; }
      const reached = new Set<string>(), stack: CutNode[] = [root], leaves = new Map<string, CutNode>();
      let kerfArea = 0, residualArea = 0;
      while (stack.length) {
        const n = stack.pop()!;
        if (reached.has(n.id)) { bad("Cyclic/repeated child in cut tree."); continue; }
        reached.add(n.id);
        if (!validRect(n.rect)) { bad("Nonpositive/nonfinite cut region."); continue; }
        if (n.kind === "cut") {
          if (!["x", "y"].includes(n.axis) || n.kerf !== job.settings.kerf) { bad("Incorrect internal cut axis/kerf."); continue; }
          const axis = n.axis, size = mmSubtract(n.position, n.rect[axis]), span = axis === "x" ? n.rect.width : n.rect.height;
          const remainder = mmSubtract(mmSubtract(span, size), n.kerf);
          if (!Number.isFinite(n.position) || size <= 0 || size >= span || remainder < 0 || n.children.length !== 2 || !n.children[0]) { bad("Out-of-bounds or redundant guillotine cut."); continue; }
          const a = nodes.get(n.children[0]), b = n.children[1] === null ? null : nodes.get(n.children[1]);
          const ar = { ...n.rect, ...(axis === "x" ? { width: size } : { height: size }) };
          const br = { ...n.rect, [axis]: mmAdd(n.position, n.kerf), ...(axis === "x" ? { width: remainder } : { height: remainder }) };
          if (!a || a.parentId !== n.id || !sameRect(a.rect, ar)) bad("First child does not partition its full parent region.");
          else stack.push(a);
          if (remainder === 0 ? n.children[1] !== null : !b || b.parentId !== n.id || !sameRect(b.rect, br)) bad("Missing/overlapping/incorrect residual child or kerf coverage.");
          else if (b) stack.push(b);
          if (a && b && mmAdd(a.rect[axis], axis === "x" ? a.rect.width : a.rect.height) > b.rect[axis]) bad("Physically overlapping cut-tree children.");
          kerfArea += n.kerf * (axis === "x" ? n.rect.height : n.rect.width);
        } else if (n.kind === "residual") residualArea += n.rect.width * n.rect.height;
        else if (n.kind === "component") {
          if (leaves.has(n.occurrenceId)) bad("Duplicate component leaf.", n.occurrenceId);
          leaves.set(n.occurrenceId, n);
        } else bad("Unknown terminal region classification.");
      }
      if (reached.size !== sheet.nodes.length) bad("Unreachable/unaccounted cut-tree region.");
      const cuts = sheet.nodes.filter(n => n.kind === "cut"), ranks = new Map(sheet.cutOrder.map((id, i) => [id, i]));
      if (ranks.size !== sheet.cutOrder.length || cuts.length !== ranks.size || sheet.cutOrder.some(id => nodes.get(id)?.kind !== "cut")) bad("Cut order has missing or duplicated cuts.");
      for (const c of cuts) if (!ranks.has(c.id) || c.parentId !== null && (!ranks.has(c.parentId) || ranks.get(c.parentId)! >= ranks.get(c.id)!)) bad("Cut order is not parent-before-child.");
      let placedArea = 0;
      if (!sheet.placements.length) bad("Used sheet contains no placed demand.");
      for (const p of sheet.placements) {
        if (seen.has(p.occurrenceId)) bad("Duplicated placed occurrence.", p.occurrenceId);
        seen.add(p.occurrenceId);
        const c = included.get(p.occurrenceId), leaf = leaves.get(p.occurrenceId);
        if (!c) { bad("Placement is not included demand.", p.occurrenceId); continue; }
        const o = orientations(c.candidate, c.review, stock, job.settings).find(o => o.rotation === p.rotation);
        if (!o || fingerprint({ rotation: p.rotation, width: p.width, height: p.height, grainAxis: p.grainAxis, grainSense: p.grainSense, physicalAxes: p.physicalAxes, physicalEdges: p.physicalEdges }) !== fingerprint(o)) bad("Incorrect blank orientation, grain, physical-axis/edge mapping or dimensions.", p.occurrenceId);
        const input = c.candidate;
        if (p.stockId !== c.stockId || p.stockId !== sheet.stockId || p.sheetId !== sheet.id || p.variantId !== input.variantId || p.appliedSourceIdentity !== job.appliedSourceIdentity || p.appliedSourceIdentity !== input.appliedSourceIdentity || p.inputFingerprint !== input.inputFingerprint || p.status !== "planning-only" || p.activeFace !== "a" || fingerprint(p.blank) !== fingerprint(input.cuttingBlankMm) || fingerprint(p.frame) !== fingerprint(input.frame) || fingerprint(p.faceConstraints) !== fingerprint(input.physicalRequirements.faces) || fingerprint(p.processPin) !== fingerprint(input.processPin) || fingerprint(p.rulePins) !== fingerprint(input.rulePins)) bad("Altered exact placement identity/material/dimension/process/source/face pins.", p.occurrenceId);
        if (!leaf || leaf.id !== p.leafId || p.x !== leaf.rect.x || p.y !== leaf.rect.y || p.width !== leaf.rect.width || p.height !== leaf.rect.height) bad("Placement does not exactly cover its component leaf.", p.occurrenceId);
        if (p.x < region.x || p.y < region.y || mmAdd(p.x, p.width) > mmAdd(region.x, region.width) || mmAdd(p.y, p.height) > mmAdd(region.y, region.height)) bad("Component extends beyond usable stock.", p.occurrenceId);
        placedArea += input.cuttingBlankMm.u * input.cuttingBlankMm.v;
      }
      if (leaves.size !== sheet.placements.length || [...leaves.keys()].some(id => !sheet.placements.some(p => p.occurrenceId === id))) bad("Component leaf coverage does not match placements.");
      for (let i = 0; i < sheet.placements.length; i++) for (let j = i + 1; j < sheet.placements.length; j++) {
        const a = sheet.placements[i], b = sheet.placements[j];
        if (a.x < mmAdd(b.x, b.width) && b.x < mmAdd(a.x, a.width) && a.y < mmAdd(b.y, b.height) && b.y < mmAdd(a.y, a.height)) bad("Physically overlapping components.");
      }
      const rawArea = stock.sheetU * stock.sheetV, usableArea = region.width * region.height;
      const a = { rawArea, usableArea, placedArea, trimArea: rawArea - usableArea, kerfArea, residualArea };
      const metric = result.perSheet.find(s => s.sheetId === sheet.id);
      if (!metric) bad("Missing per-sheet utilisation."); else verifyMetrics(metric.metrics, a, 1, sheet.placements.length, 0, sheet.nodes.length);
      for (const k of Object.keys(totals) as (keyof typeof totals)[]) totals[k] += a[k];
    }
    for (const s of job.stocks) if (s.availability.mode === "finite" && (counts.get(s.identity.id) ?? 0) > s.availability.quantity) bad("Finite stock quantity exceeded.");
    const placed = seen.size;
    for (const u of result.unplaced) {
      if (!included.has(u.occurrenceId) || seen.has(u.occurrenceId) || !u.diagnostics.length || u.diagnostics.some(d => d.occurrenceId !== u.occurrenceId || !d.message || !d.action)) bad("Invalid/duplicated unplaced occurrence or missing actionable diagnostic.", u.occurrenceId);
      seen.add(u.occurrenceId);
    }
    if (seen.size !== included.size || [...included.keys()].some(id => !seen.has(id))) bad("Included demand must occur exactly once, placed or explicitly unplaced.");
    const reconciliation = { total: job.demand.length, included: included.size, blocked: job.blocked.length, excluded: job.demand.filter(d => d.disposition === "explicitly-excluded").length, placed, unplaced: result.unplaced.length };
    if (fingerprint(reconciliation) !== fingerprint(result.reconciliation) || reconciliation.total !== reconciliation.included + reconciliation.blocked + reconciliation.excluded || reconciliation.included !== placed + result.unplaced.length) bad("Exact occurrence reconciliation failed.");
    if (!Number.isSafeInteger(result.search.work) || result.search.work < 0 || result.search.work > job.settings.limits.maxWork || result.search.attempted < 1 || result.search.attempted > job.settings.limits.strategies || result.search.optimality !== "not-proven") bad("Invalid bounded-search accounting/optimality claim.");
    verifyMetrics(result.metrics, totals, result.sheets.length, placed, result.unplaced.length, Math.max(1, result.sheets.reduce((n, s) => n + s.nodes.length, 0)));
  } catch { bad("Malformed/nonfinite layout or job data."); }
  return { valid: diagnostics.length === 0, diagnostics };
}
export function validateCurrentPlanningResult(job: PlanningJob, result: PlanningResult, current: PlanningJobInputs): LayoutValidation {
  try { assertCurrentPlanningJob(job, current); }
  catch { return { valid: false, diagnostics: [diagnostic("stale-source", null, "Current applied source/stock/job constraints changed; recomputation is required.")] }; }
  return validatePlanningResult(job, result);
}
