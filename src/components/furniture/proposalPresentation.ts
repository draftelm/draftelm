import { manufacturingFingerprint } from "../../manufacturing/canonical";
import type { PanelFieldReview } from "../../manufacturing/proposals";
import { PANEL_PROPOSAL_FIELDS, panelProposalValue } from "../../manufacturing/proposals";
import type { PanelManufacturingDocument } from "../../manufacturing/types";
import type { FurnitureResult } from "../../furniture";
/** Presentation grouping only; the unchanged review still drives atomic Apply. */
export function groupReviewChanges(review: PanelFieldReview) {
  const groups = new Map<string, PanelFieldReview["rows"][number]["changes"][number] & { componentIds: string[] }>();
  for (const row of review.rows) for (const change of row.changes) {
    const key = manufacturingFingerprint(change), existing = groups.get(key);
    if (existing) existing.componentIds.push(row.componentId);
    else groups.set(key, { ...change, componentIds: [row.componentId] });
  }
  return [...groups.values()];
}
export function panelDisplayName(source: FurnitureResult, id: string) {
  const panel = source.components.find(p => p.id === id), assembly = source.assemblies.find(a => a.id === panel?.assemblyId);
  return panel ? `${assembly?.name ?? "Panel"} / ${panel.name}` : id;
}
/** Existing differences outside the field mask stay on their original occurrences. */
export function preservedPanelDifferences(document: PanelManufacturingDocument, review: PanelFieldReview) {
  return PANEL_PROPOSAL_FIELDS.filter(field => !review.fields.includes(field)).flatMap(field => {
    const members = review.componentIds.map(id => ({ componentId: id, value: panelProposalValue(document.panels.find(p => p.componentId === id)!, field) }));
    return new Set(members.map(m => manufacturingFingerprint(m.value))).size > 1 ? [{ field, members }] : [];
  });
}
