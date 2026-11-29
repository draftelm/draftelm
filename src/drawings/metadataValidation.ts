import { scaleLabel } from "./viewports";
import type { DrawingDocument } from "./types";
import { PAPER_DIMENSIONS_MM } from "./presentation";
import { canonicalDrawingSnapshot } from "./planning/gaPlan";

/** Printed identity is bound to the same profile/source as the engineering plan.
 * A changed revision/status/page number cannot survive as an apparently current
 * preview/export merely because geometry is unchanged. */
export function validateDrawingMetadata(document: DrawingDocument): string[] {
  const issues: string[] = [], profile = document.profile;
  if (new Set(document.sheets.map(s => s.id)).size !== document.sheets.length) issues.push("Drawing sheet identities are duplicated.");
  document.sheets.forEach((s, index) => {
    const m = s.metadata, page = PAPER_DIMENSIONS_MM[profile.sheet.format], [kind, local] = s.id.split("-");
    const serial = String(profile.numbering.startAt + (profile.numbering.scheme === "sequential" ? index : Number(local) - 1)).padStart(3, "0");
    const gaViews = s.viewports.filter(v => ["ga-front", "ga-top", "ga-right", "ga-isometric"].includes(v.id));
    const iso = gaViews.find(v => v.projection === "isometric"), ortho = gaViews.find(v => v.projection !== "isometric");
    const expectedScale = s.id === "GA-001" ? [iso ? `iso ${scaleLabel(iso.scale)} primary` : "", ortho ? `${scaleLabel(ortho.scale)} orthographic` : ""].filter(Boolean).join("; ") : s.viewports.length ? "See individual views" : "Not to scale";
    if (m.scale !== expectedScale || s.viewports.some(v => !Number.isFinite(v.scale) || v.scale <= 0 || v.scaleLabel !== (v.scale === 2 ? "2:1" : scaleLabel(v.scale)))) issues.push(`Drawing ${s.id} printed scale differs from its actual paper/model transform.`);
    const number = `${profile.numbering.prefix}-${profile.numbering.scheme === "sequential" ? serial : `${kind}-${serial}`}`;
    if (s.format !== profile.sheet.format || s.widthMm !== page.width || s.heightMm !== page.height ||
      m.projectName !== profile.titleBlock.projectName || m.companyName !== profile.titleBlock.companyName ||
      canonicalDrawingSnapshot(m.additionalFields) !== canonicalDrawingSnapshot(profile.titleBlock.additionalFields) ||
      m.revision !== profile.numbering.revision || m.drawingNumber !== number || m.number !== index + 1 || m.total !== document.sheets.length ||
      m.units !== "mm" || m.status !== "PRELIMINARY - NOT FOR MANUFACTURE") issues.push(`Drawing ${s.id} paper, identification, revision or preliminary status differs from its bound profile/package.`);
  });
  return issues;
}
