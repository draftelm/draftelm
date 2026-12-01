import type { AppliedManufacturingProjection } from "./dimensions/applied";
import type { FurnitureResult } from "../furniture";
import type { ManufacturingProperty, PanelManufacturingDocument } from "./types";
import { createManufacturingSchedule } from "./schedule";
import type { ManufacturingScheduleRow } from "./schedule";
import { manufacturingNavigationGroups } from "./groups";
import { resolvePanelManufacturing } from "./variants";
import { createPanelTopology, panelEdgeId } from "./topology";
import { panelFaceView } from "./panelView";

export const suppliedStatus = (p: ManufacturingProperty<unknown>) => p.status === "verified" ? "supplied verification" : p.status === "provisional" ? "provisional" : "not specified";
export const conciseProperty = <T>(p: ManufacturingProperty<T>, format: (value: T) => string) => p.status === "unassigned" ? "Not specified" : `${format(p.value)} · ${suppliedStatus(p)}`;
export function panelLabel(source: FurnitureResult, id: string): string {
  const panel = source.components.find(c => c.id === id), assembly = source.assemblies.find(a => a.id === panel?.assemblyId);
  return panel ? `${assembly?.name ?? "Panel"} / ${panel.name}` : "Unresolved physical occurrence";
}
export interface WorkshopOccurrence { row: ManufacturingScheduleRow; label: string; nominal: string; material: string; grain: string; edges: string; finish: string }
export interface WorkshopRole { id: string; label: string; quantity: number; occurrences: WorkshopOccurrence[]; sizes: string; materials: string; grains: string; edges: string; variantCount: number }
export interface WorkshopGroup { id: string; label: string; quantity: number; roles: WorkshopRole[] }
function summary(rows: WorkshopOccurrence[], key: "nominal" | "material" | "grain" | "edges") {
  const values = new Map<string, number>(); for (const r of rows) values.set(r[key], (values.get(r[key]) ?? 0) + r.row.quantity);
  return [...values.entries()].slice(0, 2).map(([value, n]) => `${value} (${n})`).join("; ") + (values.size > 2 ? `; ${values.size - 2} more values — expand occurrences` : "");
}
/** Screen projection only. Ten-field rows/variant fingerprints and drawing outputs
 * are not edited or grouped by equal-looking summaries. */
export function createWorkshopSchedule(source: FurnitureResult, properties: PanelManufacturingDocument, applied?:AppliedManufacturingProjection): WorkshopGroup[] {
  const plan = resolvePanelManufacturing(source, properties), rows = createManufacturingSchedule(source, properties, plan, applied);
  const occurrences = rows.map((row): WorkshopOccurrence => {
    const record = properties.panels.find(p => p.componentId === row.componentId)!, panel = source.components.find(p => p.id === row.componentId)!; if (panel.kind !== "panel") throw Error("Schedule requires physical panels.");
    const size = source.bom.find(b => b.id === row.sourceBomId)!.cutSize!, view = panelFaceView(createPanelTopology(panel, record.orientation), "a", 0);
    const edgeValues = Object.entries(view.sides).map(([label, e]) => {
      const p = record.edges.find(edge => edge.edgeId === panelEdgeId(panel.id, e.key))!.treatment;
      return { assigned: p.status !== "unassigned", text: `${label[0].toUpperCase() + label.slice(1)}: ${p.status === "unassigned" ? "not specified" : p.value.kind === "none" ? `no treatment · ${suppliedStatus(p)}` : `${p.value.catalogue?.entry.name ?? p.value.specificationId ?? p.value.kind} · ${suppliedStatus(p)}`}` };
    });
    const unknown = record.edges.filter(e => e.treatment.status === "unassigned").length;
    return { row, label: panelLabel(source, row.componentId), nominal: `${size.length} × ${size.width} × ${size.thickness} mm`,
      material: conciseProperty(record.material, m => `${m.catalogue ? `${m.catalogue.entry.name} · v${m.catalogue.entry.version}${m.catalogue.entry.specification.status !== "unassigned" && m.catalogue.entry.specification.value.product?.sku ? ` · ${m.catalogue.entry.specification.value.product.sku}` : ""}` : m.description ?? `Engineering stock: ${m.stockMaterialId}`}${m.manufacturerCodes.length ? ` · ${m.manufacturerCodes.map(c => `${c.manufacturerId}=${c.code}`).join(", ")}` : ""}`),
      grain: conciseProperty(record.grain, g => g.direction === "non-directional" ? "Non-directional" : `Along physical ${g.direction === "longitudinal" ? "U" : "V"} · ${g.sense}`),
      edges: unknown === 4 ? "4 edges not specified" : `${edgeValues.filter(e => e.assigned).map(e => e.text).join("; ")}${unknown ? `; ${unknown} not specified` : ""}`,
      finish: record.faces.map(f => `${f.faceId.endsWith(":a") ? "A" : "B"}: ${conciseProperty(f.finish, v => v.kind === "none" ? "No applied finish" : v.catalogue?.entry.name ?? v.specificationId)}`).join("; ") };
  });
  return manufacturingNavigationGroups(source).map(group => ({ id: group.id, label: group.label, quantity: group.quantity, roles: group.roles.map(role => {
    const members = occurrences.filter(o => role.componentIds.includes(o.row.componentId));
    return { id: role.id, label: role.label, quantity: role.quantity, occurrences: members, sizes: summary(members, "nominal"), materials: summary(members, "material"), grains: summary(members, "grain"), edges: summary(members, "edges"), variantCount: new Set(members.map(m => m.row.variantId)).size };
  }) }));
}
