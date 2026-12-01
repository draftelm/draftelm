"use client";
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import "./workspace-dialog.css";

/** Native modal top layer supplies focus containment, inert background and Escape.
 * Children stay mounted: closing never applies or discards retained project drafts. */
export default function WorkspaceDialog({ open, title, description, size = "large", onClose, children, footer, className = "", closeLabel = "Done" }: { open: boolean; title: string; description?: string; size?: "large" | "focused"; onClose: () => void; children: ReactNode; footer?: ReactNode; className?: string; closeLabel?: string }) {
  const ref = useRef<HTMLDialogElement>(null), previous = useRef<HTMLElement | null>(null), id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
        dialog.querySelector<HTMLElement>("[data-dialog-initial-focus]")?.focus();
      }
    } else if (!open && dialog.open) {
      dialog.close();
      if (previous.current?.isConnected && previous.current.getClientRects().length) previous.current.focus();
    }
  }, [open, title]);
  useEffect(() => { const dialog=ref.current; return () => { if(dialog?.open)dialog.close(); }; }, []);
  return <dialog ref={ref} className={`workspace-dialog workspace-dialog-${size} ${className}`} aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={description ? `${id}-description` : undefined} onCancel={e => { e.preventDefault(); e.stopPropagation(); onClose(); }} onKeyDown={event => {
    if(event.key !== "Tab" || (event.target instanceof Element && event.target.closest("dialog") !== event.currentTarget)) return;
    const nodes=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href],summary,[tabindex]')).filter(node=>node.tabIndex>=0&&!node.matches(":disabled")&&node.getClientRects().length&&getComputedStyle(node).visibility!=="hidden");
    const first=nodes[0],last=nodes[nodes.length-1];
    if(!first){event.preventDefault();event.currentTarget.focus();return;}
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
  }}>
    <header className="workspace-dialog-header"><div><h2 id={`${id}-title`}>{title}</h2>{description && <p id={`${id}-description`}>{description}</p>}</div><button type="button" data-dialog-initial-focus onClick={onClose} aria-label={`Close ${title}`}>Close</button></header>
    <div className="workspace-dialog-body">{children}</div>
    <footer className="workspace-dialog-footer">{footer}<button type="button" onClick={onClose}>{closeLabel}</button></footer>
  </dialog>;
}

/** Relocate a stable DOM surface, never its React owner or WebGL renderer.
 * Restore synchronously on cleanup, including project/session replacement. */
export function RetainedSurface({ open, selector, className = "" }: { open: boolean; selector: string; className?: string }) {
  const slot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open || !slot.current) return;
    const surface = document.querySelector<HTMLElement>(selector);
    if (!surface) return;
    const marker = document.createComment("retained workspace surface");
    surface.before(marker);
    surface.querySelectorAll("canvas").forEach(canvas => canvas.dispatchEvent(new Event("inspectioncancel")));
    slot.current.append(surface);
    return () => { surface.querySelectorAll("canvas").forEach(canvas => canvas.dispatchEvent(new Event("inspectioncancel"))); marker.replaceWith(surface); };
  }, [open, selector]);
  return <div ref={slot} className={`retained-surface ${className}`} />;
}
