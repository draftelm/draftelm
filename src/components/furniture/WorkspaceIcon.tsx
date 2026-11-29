import type { CSSProperties, ReactNode } from "react";

export type WorkspaceIconName = "design" | "manufacturing" | "bom" | "drawings" | "new" | "open" | "save" | "recovery" | "settings" | "parts" | "inspector" | "fit" | "reset" | "tools" | "maximise" | "restore" | "layers" | "library" | "source" | "size" | "material" | "edging" | "grain" | "faces" | "finish";

/** Small original line icons. Labels and accessible names carry every command. */
export default function WorkspaceIcon({ name, className = "", style }: { name: WorkspaceIconName; className?: string; style?: CSSProperties }) {
  const paths: Record<WorkspaceIconName, ReactNode> = {
    design: <><path d="M4 19V5h14v14H4Z M4 10h14 M10 10v9"/><path d="m16 5 4-2v14l-2 2"/></>,
    manufacturing: <><path d="m5 3 4 4-3 3-4-4c-1 5 3 8 7 6l9 9 3-3-9-9c2-4-1-8-6-6Z"/></>,
    bom: <><path d="M8 5h13 M8 12h13 M8 19h13"/><path d="M3 4h1v2H3z M3 11h1v2H3z M3 18h1v2H3z"/></>,
    drawings: <><path d="M5 2h10l5 5v15H5V2Z M15 2v6h5 M8 12h9 M8 16h5"/></>,
    new: <><path d="M5 3h10l4 4v14H5V3Z M15 3v5h4 M12 11v7 M8.5 14.5h7"/></>,
    open: <path d="M3 7V4h6l3 3h9v3 M3 7h16l-3 13H2L3 7Z"/>,
    save: <><path d="M3 3h15l3 3v15H3V3Z M7 3v6h10V3 M7 21v-8h10v8"/></>,
    recovery: <><path d="M4 9a8 8 0 1 1 0 6 M4 3v6h6 M12 7v5l3 2"/></>,
    settings: <><path d="M3 6h18 M3 12h18 M3 18h18"/><path d="M7 3v6 M16 9v6 M10 15v6"/></>,
    parts: <><path d="M3 4h6v5H3z M3 15h6v5H3z M15 9h6v6h-6z M6 9v3h9 M6 15v-3"/></>,
    inspector: <><path d="M3 4h18v16H3V4Z M14 4v16 M17 8h1 M17 12h1 M17 16h1"/></>,
    fit: <><path d="M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M8 8h8v8H8z"/></>,
    reset: <><path d="M4 9a8 8 0 1 1 0 6 M4 3v6h6"/></>,
    tools: <><path d="M4 6h16 M4 12h16 M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
    maximise: <path d="M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6"/>,
    restore: <path d="M9 3v6H3 M21 9h-6V3 M15 21v-6h6 M3 15h6v6"/>,
    layers: <><path d="m12 3 10 5-10 5L2 8l10-5Z M2 12l10 5 10-5 M2 16l10 5 10-5"/></>,
    library: <><path d="M3 4h5v17H3V4Z M10 4h4v17h-4V4Z M16 5l4-1 3 16-4 1-3-16Z"/></>,
    size: <><path d="M3 7h18v10H3z M7 7v4 M11 7v3 M15 7v4 M19 7v3"/></>,
    material: <><path d="m12 3 9 5-9 5-9-5 9-5Z M3 8v8l9 5 9-5V8 M12 13v8"/></>,
    edging: <><path d="M4 4h16v16H4z"/><path d="M4 4h16v16" strokeWidth="3"/></>,
    grain: <><path d="M4 5c8-4 8 4 16 0 M4 12c8-4 8 4 16 0 M4 19c8-4 8 4 16 0"/></>,
    faces: <><path d="M3 5h11v14H3z M17 5h4v14h-4 M6 9h5 M6 13h5"/></>,
    finish: <><path d="m5 3 14 0v6H5z M12 9v4h5v3h-5v5 M3 5h2 M19 5h2v7"/></>,
    source: <><circle cx="12" cy="12" r="9"/><path d="M12 10v7 M12 6v1"/></>,
  };
  return <svg className={`workspace-icon ${className}`} style={style} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;
}
