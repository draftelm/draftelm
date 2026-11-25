import { canonicalDrawingSnapshot } from "./planning/gaPlan";
import type { DrawingDocument, DrawingProfile, DrawingSheet } from "./types";
import { DRAWING_PACKAGE_PROFILE_IDS as IDS } from "./types";
import type { ManufacturingDrawingInput } from "./manufacturing";
import { manufacturingOutput } from "./manufacturingOutput";

export type DrawingPurpose = "workshop" | "detailed" | "custom";
export const PACKAGE_CHOICES = [
  { id: "workshop", label: "Workshop", description: "Assembly, nominal parts and compact applied manufacturing notes. Omits functional detail, sections and hardware allowances." },
  { id: "detailed", label: "Detailed Engineering", description: "Assembly, exploded views, sections, functional details, nominal parts and detailed applied specifications. Still preliminary." },
  { id: "custom", label: "Custom", description: "Keep the current contents and choose supported sheets and presentation settings." },
] as const;
/** Versioned presentation recipes only. Preserve title, revision, pins, paper and company settings. */
export function selectDrawingPackage(profile: DrawingProfile, purpose: DrawingPurpose): DrawingProfile {
  const next = structuredClone(profile);
  if (purpose === "custom") {
    // Original saved profiles keep their historical selected-panel scope unchanged.
    if (usesPackageScope(profile)) { next.id = IDS.custom; next.name = "Custom drawing package"; }
    return next;
  }
  next.id = IDS[purpose]; next.name = purpose === "workshop" ? "Workshop package v1" : "Detailed Engineering package v1";
  next.contents = { assemblyViews: ["front", "top", "right", "isometric"], assemblySheets: { exploded: true, drawers: true, carcass: true },
    componentDrawings: true, cuttingList: { include: true, placement: "after-components" }, hardwareSchedule: purpose === "detailed",
    functionalDimensions: purpose === "detailed", contextualSections: purpose === "detailed", functionalPresentation: "contextual",
    manufacturingOutput: { propertyDrawings: true, detailedTables: purpose === "detailed", schedule: true, panelScope: "selected-and-edited", keyedAnnotations: true, catalogueLegend: true } };
  return next;
}
export function usesPackageScope(profile: DrawingProfile): boolean { return Object.values(IDS).includes(profile.id); }
export function drawingPurpose(profile: DrawingProfile): DrawingPurpose {
  for (const purpose of ["workshop", "detailed"] as const) {
    if (profile.id !== IDS[purpose]) continue;
    const contents = { ...profile.contents }; delete contents.panelManufacturing;
    if (canonicalDrawingSnapshot(contents) === canonicalDrawingSnapshot(selectDrawingPackage(profile, purpose).contents)) return purpose;
  }
  return "custom";
}
export function customiseDrawingPackage(profile: DrawingProfile): DrawingProfile {
  return usesPackageScope(profile) ? { ...profile, id: IDS.custom, name: "Custom drawing package" } : profile;
}
/** Named packages document all applied edited occurrences, independent of inspection.
 * Original configurations retain their selected / selected-and-edited semantics. */
export function packageManufacturingInput(profile: DrawingProfile, input: ManufacturingDrawingInput | undefined, panelViews?: ManufacturingDrawingInput["panelViews"]): ManufacturingDrawingInput | undefined {
  if (!input || !usesPackageScope(profile)) return input;
  return { ...input, requestedPanelIds: manufacturingOutput(profile).panelScope === "selected" ? input.requestedPanelIds : [], panelViews: panelViews ?? input.panelViews };
}
export function packageExclusions(profile: DrawingProfile, document: DrawingDocument | null): string[] {
  if (!document) return ["Contents unavailable until the current inputs validate."];
  const c = profile.contents, output = manufacturingOutput(profile);
  return [...document.output.omittedSections,
    !output.propertyDrawings || !c.componentDrawings ? "physical panel property maps" : "",
    !output.detailedTables || !c.componentDrawings ? "detailed panel property tables" : "",
    !output.schedule || !c.cuttingList.include ? "printed manufacturing schedule" : "",
    !output.catalogueLegend ? "catalogue legend" : "",
    !document.sheets.some(s => s.manufacturingComponentId) && c.componentDrawings && (output.propertyDrawings || output.detailedTables) ? "no panel property sheets: no occurrences in the current property scope" : "",
    output.catalogueLegend && !document.sheets.some(s => s.id.startsWith("LC-")) ? "no catalogue legend: no referenced definitions" : "",
  ].filter(Boolean);
}
/** Exact generated references only. No guessed issue/section association. */
export function referencedPanelSheets(document: DrawingDocument | null, componentId: string): DrawingSheet[] {
  return document?.sheets.filter(s => s.manufacturingComponentId === componentId || s.viewports.some(v => v.references.some(r => r.componentId === componentId))) ?? [];
}
