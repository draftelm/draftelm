import type { FurnitureResult } from "../furniture";
import { assertManufacturingSource } from "./source";

export interface ManufacturingComponentGroup { id: string; label: string; componentIds: string[]; quantity: number; description: string }
/** Original schema-v1 recovery grouping. UI uses manufacturingNavigationGroups below.
 * Registered drawer-chest identity adapter, not a size/name-based equivalence rule.
 * Unknown families/roles remain in an explicit unclassified group. */
export function manufacturingComponentGroups(source: FurnitureResult): ManufacturingComponentGroup[] {
  assertManufacturingSource(source);
  const root = source.assemblies.find(a => a.id === "chest" && a.parentId === null);
  const carcass = source.assemblies.find(a => a.id === "chest/carcass" && a.parentId === root?.id);
  const drawers = root ? source.assemblies.filter(a => a.parentId === root.id && /^chest\/drawer-[1-9]\d*$/.test(a.id)) : [];
  const panels = source.components.filter(c => c.kind === "panel");
  const owned = (id: string, assembly: typeof carcass) => !!assembly && assembly.componentIds.includes(id);
  const fronts: string[] = [], boxes: string[] = [], sides: string[] = [], other: string[] = [];
  for (const panel of panels) {
    const drawer = drawers.find(a => a.id === panel.assemblyId && owned(panel.id, a));
    if (drawer && panel.id === `${drawer.id}/front`) fronts.push(panel.id);
    else if (drawer && ["bottom", "left", "right", "box-front", "rear"].some(k => panel.id === `${drawer.id}/${k}`)) boxes.push(panel.id);
    else if (carcass && panel.assemblyId === carcass.id && owned(panel.id, carcass) && ["base", "top", "left", "right", "back"].some(k => panel.id === `${carcass.id}/${k}`)) sides.push(panel.id);
    else other.push(panel.id);
  }
  return ([
    ["drawer-fronts", "Drawer fronts", fronts, "Separate fronts, each with its own face and edge requirements."],
    ["carcass", "Carcass", sides, "Outer panels and back; stock and orientations can differ."],
    ["drawer-boxes", "Drawer boxes", boxes, "Box sides, front/rear and bottoms; review material and orientation differences."],
    ["other", "Other panels", other, "No registered role mapping. Review physical occurrences individually."],
  ] as const).filter(([, , ids]) => ids.length).map(([id, label, ids, description]) => ({ id, label, description, componentIds: [...ids].sort(), quantity: panels.filter(p => ids.includes(p.id)).reduce((n, p) => n + p.quantity, 0) }));
}

export interface ManufacturingRoleGroup extends ManufacturingComponentGroup { scopeLabel: string }
export interface ManufacturingNavigationGroup extends ManufacturingComponentGroup { roles: ManufacturingRoleGroup[] }
/** User navigation only. The original three-group adapter above is retained as the
 * schema-v1 recovery boundary, so existing broad carcass/box drafts are not lost.
 * Membership here refines its registered semantic IDs, never labels or sizes. */
export function manufacturingNavigationGroups(source: FurnitureResult): ManufacturingNavigationGroup[] {
  const registered = manufacturingComponentGroups(source);
  const members = (id: string) => registered.find(g => g.id === id)?.componentIds ?? [];
  const role = (id: string, label: string, scopeLabel: string, componentIds: string[]): ManufacturingRoleGroup => ({ id, label, scopeLabel, componentIds, quantity: componentIds.reduce((n, id) => n + source.components.find(p => p.id === id)!.quantity, 0), description: "Explicit role membership only; stock, frame and supplied properties still require review." });
  const carcass = members("carcass"), boxes = members("drawer-boxes");
  const sameKeys = (ids: string[], keys: string[]) => ids.filter(id => keys.some(k => id.endsWith(`/${k}`)));
  const rows: [string, string, string, ManufacturingRoleGroup[]][] = [
    ["drawer-fronts", "Drawer fronts", "Separate fronts; no good-face or edge requirements are inferred.", [role("drawer-fronts", "Drawer fronts", "drawer fronts", members("drawer-fronts"))]],
    ["carcass", "Carcass panels", "Main carcass only. The back has its own setup; assembly and BOM are unchanged.", [role("carcass-sides", "Sides", "carcass sides", sameKeys(carcass, ["left", "right"])), role("carcass-horizontal", "Top & base", "top & base panels", sameKeys(carcass, ["top", "base"]))]],
    ["back", "Back panel", "The existing inset back occurrence; no new construction or fixing assumptions.", [role("back", "Back panel", "back panels", sameKeys(carcass, ["back"]))]],
    ["drawer-boxes", "Drawer boxes", "Inspect sides, fronts/rears and bottoms separately before proposing requirements.", [role("box-sides", "Sides", "drawer-box sides", sameKeys(boxes, ["left", "right"])), role("box-ends", "Fronts & rears", "drawer-box fronts & rears", sameKeys(boxes, ["box-front", "rear"])), role("box-bottoms", "Bottoms", "drawer-box bottoms", sameKeys(boxes, ["bottom"]))]],
    ["other", "Other panels", "Unregistered occurrences require individual setup.", members("other").map(id => role(id, source.components.find(p => p.id === id)!.name, "unclassified panels", [id]))],
  ];
  return rows.map(([id, label, description, roles]) => {
    const present = roles.filter(r => r.componentIds.length), componentIds = present.flatMap(r => r.componentIds);
    return { id, label, description, roles: present, componentIds, quantity: present.reduce((n, r) => n + r.quantity, 0) };
  }).filter(g => g.componentIds.length);
}
export function manufacturingPanelRole(source: FurnitureResult, componentId: string): ManufacturingRoleGroup {
  const role = manufacturingNavigationGroups(source).flatMap(g => g.roles).find(r => r.componentIds.includes(componentId));
  if (!role) throw new Error("Select an existing physical panel role.");
  return role;
}
/** Basic policy, not manufacturing equivalence. Advanced retains explicit cross-role
 * editing with its existing exact-scope review. Old recovery scopes stay visible. */
export function assertGuidedRoleScope(source: FurnitureResult, referenceId: string, componentIds: string[]): void {
  const role = manufacturingPanelRole(source, referenceId);
  if (componentIds.some(id => !role.componentIds.includes(id))) throw new Error(`This proposal includes panels outside ${role.scopeLabel}. Choose the selected panel or this role before reviewing in Basic. The saved scope is retained; Advanced can review an explicit wider scope.`);
}
