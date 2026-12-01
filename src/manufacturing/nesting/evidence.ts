/** Small internal SVG evidence renderer, not a production cutting report/UI. */
import type { PlanningJob, PlanningResult } from "./contracts";
import type { PlanningJobInputs } from "./job";
import { validateCurrentPlanningResult } from "./validator";
import { PlanningInputError } from "./contracts";
import { usable } from "./constraints";
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
export function renderPlanningEvidence(job: PlanningJob, result: PlanningResult, current: PlanningJobInputs, sheetId: string): string {
  const check = validateCurrentPlanningResult(job, result, current);
  if (!check.valid) throw new PlanningInputError(check.diagnostics);
  const sheet = result.sheets.find(s => s.id === sheetId);
  if (!sheet) throw new Error("Select an actual validated sheet.");
  const stock = job.stocks.find(s => s.identity.id === sheet.stockId)!, region = usable(stock, job.settings);
  const scale = 640 / Math.max(stock.sheetU, stock.sheetV), offsetX = 24, offsetY = 150;
  const height = Math.max(850, offsetY + stock.sheetV * scale + 100, 240 + sheet.nodes.length * 17 + sheet.placements.length * 22);
  const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img" aria-label="Validated illustrative beam saw cutting optimisation evidence">`,
    '<defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4" fill="none" stroke="#143d62"/></marker></defs>',
    '<rect width="100%" height="100%" fill="#fff"/>', '<g font-family="sans-serif" fill="#162a3b">'];
  const text = (x: number, y: number, s: string, size = 13) => parts.push(`<text x="${x}" y="${y}" font-size="${size}">${escape(s)}</text>`);
  text(24, 30, "ILLUSTRATIVE PLANNING ONLY — NOT AUTHORISED WORKSHOP INSTRUCTIONS", 18);
  text(24, 55, `${sheet.id} · ${stock.stockReference} · ${stock.sheetU} × ${stock.sheetV} × ${stock.thickness} mm`);
  text(24, 77, `Scope: ${result.scope}; project ${result.reconciliation.total}; included ${result.reconciliation.included}; blocked ${result.reconciliation.blocked}; excluded ${result.reconciliation.excluded}; placed ${result.reconciliation.placed}; unplaced ${result.reconciliation.unplaced}`);
  const m = result.perSheet.find(s => s.sheetId === sheet.id)!.metrics;
  text(24, 99, `Raw/usable yield: ${(100 * m.rawUtilisation).toFixed(2)}% / ${(100 * m.usableUtilisation).toFixed(2)}%; blank ${m.placedArea.toFixed(3)}; trim ${m.trimArea.toFixed(3)}; kerf ${m.kerfArea.toFixed(3)}; residual ${m.residualArea.toFixed(3)} mm²`);
  text(24, 121, `Kerf ${job.settings.kerf} mm; trims L/R/T/B ${Object.values(job.settings.trim).join(" / ")} mm; stock grain ${stock.grainAxis}/${stock.grainSense}. X→ stock U; Y↓ stock V.`);
  parts.push(`<g transform="translate(${offsetX} ${offsetY}) scale(${scale})">`);
  parts.push(`<rect width="${stock.sheetU}" height="${stock.sheetV}" fill="#f4dfe2" stroke="#162a3b" stroke-width="${1 / scale}"/>`);
  parts.push(`<rect x="${region.x}" y="${region.y}" width="${region.width}" height="${region.height}" fill="#f6f7f8" stroke="#576d7e" stroke-dasharray="${5 / scale} ${3 / scale}" stroke-width="${1 / scale}"/>`);
  for (const n of sheet.nodes) {
    if (n.kind === "residual") parts.push(`<rect x="${n.rect.x}" y="${n.rect.y}" width="${n.rect.width}" height="${n.rect.height}" fill="#e3e7eb" stroke="#aab4bd" stroke-width="${.5 / scale}"><title>${escape(n.id)}: residual, reuse unassessed</title></rect>`);
    if (n.kind === "cut") parts.push(`<rect x="${n.axis === "x" ? n.position : n.rect.x}" y="${n.axis === "y" ? n.position : n.rect.y}" width="${n.axis === "x" ? n.kerf : n.rect.width}" height="${n.axis === "y" ? n.kerf : n.rect.height}" fill="#c64b10"><title>${escape(n.id)}: full parent ${n.axis} cut at ${n.position}, kerf ${n.kerf}</title></rect>`);
  }
  for (const [i, p] of sheet.placements.entries()) {
    parts.push(`<rect x="${p.x}" y="${p.y}" width="${p.width}" height="${p.height}" fill="${i % 2 ? "#cfdfec" : "#dbe8cf"}" stroke="#294e64" stroke-width="${.7 / scale}"><title>${escape(p.occurrenceId)}; ${p.blank.u}×${p.blank.v}×${p.blank.t}; ${p.rotation}°; ${escape(p.leafId)}</title></rect>`);
    text(p.x + 5 / scale, p.y + Math.min(p.height / 2, 16 / scale), `P${i + 1}: ${p.width}×${p.height} (${p.rotation}°)`, Math.min(12 / scale, p.height / 3));
    if (p.grainAxis !== "non-directional") {
      const x = p.x + p.width / 2, y = p.y + p.height / 2, length = Math.min(p.width, p.height) / 3;
      const sign = p.grainSense === "negative" ? -1 : 1;
      parts.push(`<path d="M${x},${y} l${p.grainAxis === "x" ? length * sign : 0},${p.grainAxis === "y" ? length * sign : 0}" stroke="#143d62" stroke-width="${1.5 / scale}" marker-end="url(#arrow)"/>`);
    }
  }
  parts.push("</g>");
  let y = 155;
  text(700, y, "Exact physical occurrences / calculated blanks", 15); y += 24;
  for (const [i, p] of sheet.placements.entries()) { text(700, y, `P${i + 1} ${p.occurrenceId}`, 11); y += 17; text(710, y, `${p.blank.u} × ${p.blank.v} × ${p.blank.t} mm; leaf ${p.leafId}; grain ${p.grainAxis}`, 10); y += 22; }
  y += 12; text(700, y, "Cut tree (parent → children; cut order is topological)", 14); y += 22;
  for (const n of sheet.nodes) {
    const label = n.kind === "cut" ? `${n.id} → ${n.children.join(", ")} | ${n.axis}=${n.position}; k=${n.kerf}` : n.kind === "component" ? `${n.id} component ${sheet.placements.findIndex(p => p.occurrenceId === n.occurrenceId) + 1}` : `${n.id} residual ${n.rect.width.toFixed(3)}×${n.rect.height.toFixed(3)}`;
    text(700, y, label, 10); y += 17;
  }
  text(24, offsetY + stock.sheetV * scale + 30, "Grey = residual (reuse unassessed); rust = internal kerf; pink = perimeter exclusion.");
  text(24, offsetY + stock.sheetV * scale + 52, "Generic recursive straight-cut feasibility only. No machine program, postprocessor or production approval.");
  y += 15;
  for (const u of result.unplaced) { text(700, y, `Unplaced ${u.occurrenceId}: ${u.diagnostics.map(d => d.code).join(", ")}`, 10); y += 17; }
  parts.push("</g></svg>");
  return parts.join("\n");
}
