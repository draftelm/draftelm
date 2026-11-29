import type { FurnitureResult } from "../../furniture";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import { useId } from "react";
import WorkspaceIcon from "./WorkspaceIcon";
import type { WorkspaceIconName } from "./WorkspaceIcon";

export const INSPECTOR_CATEGORIES = [
  { id: "size", label: "Size", icon: "size" },
  { id: "material", label: "Material", icon: "material" },
  { id: "edge", label: "Edging", icon: "edging" },
  { id: "grain", label: "Grain", icon: "grain" },
  { id: "face", label: "Faces", icon: "faces" },
  { id: "finish", label: "Finish", icon: "finish" },
  { id: "details", label: "Details", icon: "source" },
] as const satisfies readonly { id: string; label: string; icon: WorkspaceIconName }[];
export type InspectorCategory = typeof INSPECTOR_CATEGORIES[number]["id"];
export type PropertyQuestion = Exclude<InspectorCategory, "size" | "details">;

/** Presentation only. All physical panels support these existing property families. */
export default function InspectorCategories({ value, onChange, summary, children }: { value: InspectorCategory; onChange: (category: InspectorCategory) => void; summary?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return <>
    <div className="inspector-category-navigation">{summary}<div className="inspector-categories" role="tablist" aria-label="Component properties">
      {INSPECTOR_CATEGORIES.map((category, index) => <button key={category.id} type="button" role="tab" id={`${id}-${category.id}`} aria-selected={value === category.id} aria-controls={`${id}-editor`} tabIndex={value === category.id ? 0 : -1} onClick={() => onChange(category.id)} onKeyDown={event => {
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const next = event.key === "Home" ? 0 : event.key === "End" ? INSPECTOR_CATEGORIES.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + INSPECTOR_CATEGORIES.length) % INSPECTOR_CATEGORIES.length;
        onChange(INSPECTOR_CATEGORIES[next].id);
        event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
      }}><WorkspaceIcon name={category.icon}/><span>{category.label}</span></button>)}
    </div></div>
    <div className="inspector-category-content" role="tabpanel" id={`${id}-editor`} aria-labelledby={`${id}-${value}`}>{children}</div>
  </>;
}

/** Reuse the tree's existing semantic side qualifiers; never alter occurrence IDs. */
export function inspectorPanelName(source: FurnitureResult, id: string): string {
  const side = ({ left: "Left", right: "Right", "box-front": "Front", rear: "Rear" } as Record<string,string>)[id.slice(id.lastIndexOf("/") + 1)];
  return `${panelLabel(source,id)}${side ? ` · ${side}` : ""}`;
}
