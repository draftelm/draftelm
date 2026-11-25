import type { PanelFocusTarget } from "../../manufacturing/reviewIssues";
/** A navigation hint never stages a property or changes the inspected physical face.
 * If the requested face differs, focus its explicit selector to preserve valid reviews. */
export function manufacturingFocusSelector(target: PanelFocusTarget, mode: "basic" | "advanced", currentFace: "a" | "b"): string | null {
  if (target.face && target.face !== currentFace) return `[data-focus-face="${target.face}"]`;
  if (mode === "basic") return target.category === "general" ? null : `[data-manufacturing-task="${target.category}"]`;
  const labels: Record<string, string> = { material: "Panel material description", grain: "Panel grain orientation", edge: "Selected edge treatment state", face: `Face ${currentFace.toUpperCase()} role`, finish: `Face ${currentFace.toUpperCase()} surface finish` };
  return labels[target.category] ? `[aria-label="${labels[target.category]}"]` : null;
}
export function focusManufacturingControl(root: HTMLElement | null, selector: string | null): void {
  if (!root) return;
  const target = selector ? root.querySelector<HTMLElement>(selector) ?? root : root;
  let parent = target.parentElement;
  while (parent && parent !== root) { if (parent instanceof HTMLDetailsElement) parent.open = true; parent = parent.parentElement; }
  target.focus({ preventScroll: true }); target.scrollIntoView({ block: "nearest" });
}
