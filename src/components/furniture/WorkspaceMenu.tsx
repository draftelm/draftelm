"use client";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import WorkspaceIcon from "./WorkspaceIcon";
import type { WorkspaceIconName } from "./WorkspaceIcon";

/** Disclosure of real commands, using ordinary keyboard-focusable buttons. */
export default function WorkspaceMenu({ label, icon, children, className = "" }: { label: string; icon: WorkspaceIconName; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => { if (ref.current?.open && event.target instanceof Node && !ref.current.contains(event.target)) ref.current.open = false; };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  return <details ref={ref} className={`workspace-menu ${className}`} onKeyDown={event => {
    if (event.key === "Escape" && ref.current?.open) { event.preventDefault(); event.stopPropagation(); ref.current.open = false; ref.current.querySelector("summary")?.focus(); }
  }}><summary><WorkspaceIcon name={icon}/><span>{label}</span><span className="workspace-menu-caret" aria-hidden="true">⌄</span></summary><div className="workspace-menu-body" onClick={event => {
    if (event.target instanceof Element && event.target.closest("button") && ref.current) {
      ref.current.open = false;
      // A stable trigger restores focus after a command opens a retained dialog.
      ref.current.querySelector("summary")?.focus();
    }
  }}>{children}</div></details>;
}
