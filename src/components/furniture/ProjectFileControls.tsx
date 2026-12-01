"use client";
import { useEffect, useRef, useState } from "react";
import type { DraftelmProjectFile, ProjectContent } from "../../project/projectFile";
import { createProjectFile, MAX_PROJECT_BYTES, parseProjectFile, projectFilename, serializeProjectFile } from "../../project/projectFile";
import ConfirmProjectAction from "./ConfirmProjectAction";
import type { ProjectAction } from "./ConfirmProjectAction";
import WorkspaceIcon from "./WorkspaceIcon";

const button = "rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-40";
export default function ProjectFileControls({ onDirtyChange,identity, onName, capture, changeKey, pendingCount, initialFile, onReplace, compact = false, professional = false }: { compact?: boolean; professional?: boolean; onDirtyChange?: (dirty: boolean) => void;
  identity: { id: string; name: string }; onName: (name: string) => void; capture: (includeDrafts: boolean) => ProjectContent;
  changeKey: string; pendingCount: number; initialFile?: DraftelmProjectFile; onReplace: (file: DraftelmProjectFile | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const [savedKey, setSavedKey] = useState(initialFile ? changeKey : "");
  const [revision, setRevision] = useState(initialFile?.provenance.savedRevision ?? 0);
  const [includeDrafts, setIncludeDrafts] = useState(!!initialFile?.recovery);
  const [message, setMessage] = useState(initialFile ? `Opened revision ${initialFile.provenance.savedRevision}. Applied values restored together; recovered drafts remain uncommitted.` : "");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [action, setAction] = useState<ProjectAction | null>(null);
  const dirty = changeKey !== savedKey;
  useEffect(()=>{onDirtyChange?.(dirty);},[dirty,onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    let leaving = false;
    const warn = (e: BeforeUnloadEvent) => { if (!leaving) { e.preventDefault(); e.returnValue = ""; } };
    const guardLink = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (!["http:", "https:"].includes(url.protocol) || url.origin === location.origin && url.pathname === location.pathname) return;
      e.preventDefault(); e.stopPropagation();
      setAction({ title: "Leave this furniture project?", confirmLabel: "Leave project", description: "Project changes or drafts have not been included in the latest downloaded file. Leaving loses this session. Save project first to recover dimensions, applied properties, libraries and drawing settings.", run: () => { leaving = true; location.assign(url.href); } });
    };
    window.addEventListener("beforeunload", warn); document.addEventListener("click", guardLink, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", guardLink, true); };
  }, [dirty]);
  function save() {
    try {
      const file = createProjectFile(capture(includeDrafts), revision + 1);
      const url = URL.createObjectURL(new Blob([serializeProjectFile(file, true)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = projectFilename(identity.name); document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setRevision(file.provenance.savedRevision); setSavedKey(!includeDrafts && pendingCount ? "" : changeKey); setError("");
      setMessage(`Downloaded revision ${file.provenance.savedRevision}: ${file.identity.name}. ${file.recovery ? `${file.recovery.panels.length} uncommitted draft(s) included; no Apply was performed.` : "Applied project only; pending drafts are excluded."} Keep the downloaded file for recovery.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Project could not be saved. Current work is unchanged."); }
  }
  async function open(file?: File) {
    if (!file) return;
    const serial = ++request.current;
    setReading(true); setError("");
    try {
      if (file.size > MAX_PROJECT_BYTES) throw new Error("Project file exceeds 16 MiB. Current work is unchanged.");
      const candidate = parseProjectFile(await file.text());
      if (serial !== request.current) return;
      const f = candidate.file, d = f.specification.dimensions;
      setAction({ title: `Open ${f.identity.name}?`, confirmLabel: "Replace current project", description: `${f.identity.name}\nChest of drawers (drawer-chest) · ${d.width} × ${d.height} × ${d.depth} mm · ${f.specification.drawerCount} drawers\nSaved project revision ${f.provenance.savedRevision} · ${f.provenance.savedAt}\n\n${candidate.warnings.join("\n")}\n\nReplace the current project and all session drafts${dirty ? ", including unsaved changes" : ""}? Undo history, review consent and unfinished library forms reset. Cancel keeps current work.`, run: () => { onReplace(f); } });
    } catch (e) { if (serial === request.current) setError(e instanceof Error ? e.message : "Project could not be opened. Current work is unchanged."); }
    finally { if (serial === request.current) setReading(false); }
  }
  return <section aria-label="Project files" className={professional ? "project-command-bar" : `${compact ? "mb-2 p-2" : "mb-3 p-3"} rounded-xl border border-white/15 bg-slate-900/70`}>
    <div className={professional ? "project-command-body" : "flex flex-wrap items-end gap-3"}>
      {professional && <div className="workspace-brand"><span className="workspace-brand-mark" aria-hidden="true">D</span><span>DRAFTELM<small>Furniture workspace</small></span></div>}
      <label className={`min-w-0 flex-1 text-xs text-slate-300 ${professional ? "workspace-project-identity" : ""}`}>Project name<input aria-label="Project name" maxLength={120} value={identity.name} onChange={e => onName(e.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-white/20 bg-slate-950 px-3 py-2 text-sm text-white sm:max-w-80" /></label>
      <p role="status" aria-label="Project save status" data-file-dirty={dirty} className={`workspace-file-status py-2 text-xs ${dirty ? "text-amber-200" : "text-blue-200"}`}>{dirty ? "Unsaved changes" : "Matches downloaded project"} · revision {revision}</p>
      <div className="project-file-actions flex flex-wrap gap-2"><button type="button" aria-label="New project" className={button} onClick={() => setAction({ title: "Start a new project?", confirmLabel: "New reference project", description: "Start a new chest of drawers at 900 × 850 × 500 mm with four drawers, unspecified manufacturing properties and default drawings. This replaces all current project data and pending drafts. Download Save project first if you need to recover this work.", run: () => onReplace(null) })}>{professional && <WorkspaceIcon name="new"/>}{professional ? "New" : "New project"}</button>
      <button type="button" aria-label={reading ? "Checking project…" : "Open project"} className={button} disabled={reading} onClick={() => input.current?.click()}>{professional && <WorkspaceIcon name="open"/>}{reading ? "Checking project…" : professional ? "Open" : "Open project"}</button>
      <button type="button" className={`${button} bg-blue-600/40`} onClick={() => pendingCount && !includeDrafts ? setAction({ title: "Save applied project without drafts?", confirmLabel: "Download applied project", description: `${pendingCount} pending panel draft(s) will not be in this file. They remain in this session and the unsaved indication stays on. To recover pending edits too, cancel and select Include pending panel drafts. Unfinished library/process forms and undo history are never included.`, run: save }) : save()}>{professional && <WorkspaceIcon name="save"/>}Save project</button></div>
    <details className="project-save-options text-xs text-slate-300 sm:ml-auto"><summary className="cursor-pointer">{professional && <WorkspaceIcon name="recovery"/>}<span>Save options & recovery</span></summary><div className="project-save-options-body max-w-lg"><label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={includeDrafts} onChange={e => setIncludeDrafts(e.target.checked)} />Include pending panel drafts (uncommitted)</label><p className="mt-2">Applied values, full cabinet configuration, catalogue versions and drawing settings are always included. Draft recovery includes panel fields, physical edge, scopes and guided field selection. Saved process profile versions, exact assignments and overrides are included. Undo history, unfinished library/preset/process assignment forms, camera and drawer movement are session-only. Files are explicit downloads; there is no auto-save.</p></div></details>
    </div>
    <input ref={input} type="file" aria-label="Open DRAFTELM project file" accept=".draftelm.json,application/json" className="sr-only" tabIndex={-1} onChange={e => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ""; void open(f); }} />
    {message && <p role="status" className="mt-2 break-words text-xs text-blue-200">{message}</p>}
    {error && <p role="alert" className="mt-2 whitespace-pre-line break-words text-sm text-red-200">{error}</p>}
    {action && <ConfirmProjectAction action={action} onClose={() => setAction(null)} />}
  </section>;
}
