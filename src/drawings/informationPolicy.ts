import type { DrawingDocument, DrawingProfile, DrawingViewport } from "./types";
import type { FunctionalDimensionPlan } from "./planning/functionalTypes";
import { drawingPurpose } from "./outputPackages";
import { drawingRegion } from "./layout";
import { paginateManufacturingTable } from "./manufacturing";
import { formatManufacturingNumber } from "./presentation";

export type DimensionInformationClass = "overall" | "functional-assembly" | "component-definition" | "construction-relationship" | "reference" | "inspection";
/** Information selection never changes the semantic plans or numerical values.
 * REF is an additional meaning, not permission to infer production authority. */
export function dimensionInformation(document: Pick<DrawingDocument, "gaPlan" | "componentDimensionPlan" | "functionalDimensionPlan">) {
  const functional = document.functionalDimensionPlan;
  return [
    ...document.gaPlan.dimensions.map(d => ({ id: d.id, valueMm: d.valueMm, classification: "overall" as DimensionInformationClass, reference: false })),
    ...document.componentDimensionPlan.dimensions.map(d => ({ id: d.id, valueMm: d.valueMm, classification: "component-definition" as DimensionInformationClass, reference: false })),
    ...functional.requests.flatMap(r => {
      const d = functional.dimensions.find(d => d.id === r.dimensionId);
      return d ? [{ id: d.id, valueMm: d.valueMm, classification: (["offset", "relative-position"].includes(r.classification) ? "construction-relationship" : !r.required ? "reference" : "functional-assembly") as DimensionInformationClass, reference: true }] : [];
    }),
  ];
}

export function purposeComponentNotes(profile: DrawingProfile, view: DrawingViewport): DrawingViewport {
  const purpose = drawingPurpose(profile);
  if (purpose === "custom") return view;
  return { ...view, annotations: [...view.annotations, ...(purpose === "workshop"
    ? ["Use applied material, edges, grain and faces in schedule. Nominal size only."]
    : [`Physical occurrences: ${view.references.map(r => r.componentId).join(", ")}`, "Definition: rectangular-panel-dimensions-1. Tolerance / datum: unspecified."])] };
}

/** Group only exact equal numeric values and matching relationship kinds.
 * Workshop prints all required supported requests, including zero/coincident values and
 * unsupported diagnostics, without duplicating the engineering detail views. */
export function workshopRelationshipRows(plan: FunctionalDimensionPlan, required = true) {
  const groups = new Map<string, typeof plan.requests>();
  for (const request of plan.requests.filter(r => r.required === required && r.state === "resolved")) {
    const dimension = plan.dimensions.find(d => d.id === request.dimensionId)!;
    const key = JSON.stringify([request.kind, dimension.valueMm]);
    groups.set(key, [...(groups.get(key) ?? []), request]);
  }
  return [...groups.values()].map(requests => {
    const request = requests[0], d = plan.dimensions.find(d => d.id === request.dimensionId)!;
    const assemblies = [...new Set(requests.flatMap(r => r.assemblyIds))];
    return { id: `register:${request.id}`, cells: [request.label, `${formatManufacturingNumber(d.valueMm)} REF`, `${assemblies.join(", ")} (${requests.length} relationships)`] };
  }).concat(plan.requests.filter(r => r.required === required && r.state !== "resolved").map(r => ({ id: r.id, cells: [r.label, "Unresolved", r.reason ?? r.state] })));
}

/** Both registers use the same readable, paginated table primitive as schedules. */
export function purposeInformationTables(source: import("../furniture").FurnitureResult, profile: DrawingProfile, plan: FunctionalDimensionPlan, page: { width: number; height: number }) {
  const purpose = drawingPurpose(profile), body = drawingRegion(page);
  const frame = { ...body, y: body.y + 7, height: body.height - 7 };
  if (purpose === "custom") return [];
  const engineering = purpose === "detailed";
  const rows = engineering ? [
    { id: "source-policy", cells: ["Source / measurement policy", "Nominal geometry", `Assembly: rectangular-assembly-layout-1. Functional: ${plan.binding.ruleVersion}. No verified cutting dimensions, tolerance system or inspection requirements.`] },
    ...source.issues.map((issue, i) => ({ id: `source-issue:${i}:${issue.code}`, cells: [issue.code, issue.severity, `${issue.message}${issue.componentIds?.length ? ` Occurrences: ${issue.componentIds.join(", ")}` : ""}`] })),
    ...workshopRelationshipRows(plan, false).map(r => ({ ...r, cells: [`Reference: ${r.cells[0]}`, r.cells[1], r.cells[2]] })),
    ...plan.diagnostics.map((d, i) => ({ id: `functional-issue:${i}`, cells: [d.code, d.requestId ?? "Functional plan", d.message] })),
  ] : [...workshopRelationshipRows(plan), ...workshopRelationshipRows({ ...plan, requests: plan.requests.filter(r => ["offset", "relative-position"].includes(r.classification)) }, false)];
  const columns = engineering
    ? [{ label: "Technical source / diagnostic", width: body.width * 0.29 }, { label: "Status", width: body.width * 0.16 }, { label: "Supported evidence / unresolved requirement", width: body.width * 0.55 }]
    : [{ label: "Assembly relationship", width: body.width * 0.4 }, { label: "Nominal mm", width: body.width * 0.17 }, { label: "Applies to", width: body.width * 0.43 }];
  const blockers = source.issues.filter(i => i.severity !== "info").map(i => i.code);
  return paginateManufacturingTable(columns, rows, frame).map((table, i) => ({
    id: `${engineering ? "ED" : "WR"}-${String(i + 1).padStart(3, "0")}`,
    subject: engineering ? "Engineering source and unresolved requirements" : "Workshop assembly relationship register", table,
    annotations: [engineering ? "Technical evidence remains preliminary. Exact panel occurrences: CP / MS; physical requirements and variants remain source-bound."
      : "REF values from existing nominal geometry; no tolerances, machining or verified cutting sizes. Resolve manufacturing blockers before production.",
    ...(engineering || !blockers.length ? [] : [`Unresolved source requirements: ${blockers.join(", ")}. Applied requirements: MS schedule.`])],
  }));
}
