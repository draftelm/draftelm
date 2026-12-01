"use client";
import { useCallback, useEffect, useMemo, useState, useRef, useImperativeHandle, useSyncExternalStore } from "react";
import type { Ref } from "react";
import type { ManufacturingSessionSnapshot, PanelDraftRecovery } from "../../project/projectFile";
import { getDrawingProfile } from "../../drawings/profiles";
import { manufacturingWorkflowProfile } from "../../drawings/manufacturingOutput";
import type { FurnitureResult } from "../../furniture";
import { manufacturingNavigationGroups, createPanelManufacturingDocument, parseManufacturingCatalogue, mergeManufacturingCatalogue, collectCatalogueReferences, hasSyntheticCatalogue, manufacturingFingerprint, parsePanelPropertyStorage, rebasePanelManufacturing, syntheticPanelExample, validatePanelManufacturingDocument } from "../../manufacturing";
import type { ManufacturingCatalogue, FaceKey, PanelViewRotation, PanelManufacturingDocument } from "../../manufacturing";
import type { ManufacturingDrawingInput } from "../../drawings/manufacturing";
import ManufacturingSchedule from "./ManufacturingSchedule";
import type { PanelSelection } from "./viewerGeometry";
import UnifiedInspector from "./UnifiedInspector";
import UnifiedInspectionDock from "./UnifiedInspectionDock";
import type { InspectionHandle } from "./UnifiedInspectionDock";
import type { ProjectTool } from "./WorkspaceNavigation";
import { inspectorPanelName } from "./InspectorCategories";
import type { InspectorCategory } from "./InspectorCategories";
import WorkspaceIcon from "./WorkspaceIcon";
import type { ManufacturingArea } from "./unifiedWorkspace";
import { createManufacturingReview, canNavigateManufacturing } from "../../manufacturing/reviewIssues";
import type { PanelNavigationIntent, PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { configurationText } from "../presentation/engineeringText";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import DrawingReviewWorkspace from "../drawings/DrawingReviewWorkspace";
import DrawingPanel from "../drawings/DrawingPanel";
import PanelPropertyForm from "./PanelPropertyForm";
import WorkspaceTabs from "./WorkspaceTabs";
import ConfirmProjectAction from "./ConfirmProjectAction";
import type { ProjectAction } from "./ConfirmProjectAction";
import ManufacturingProcesses from "./ManufacturingProcesses";
import { processIssueProof } from "./ProcessIssues";
import type { ManufacturingProcessesHandle } from "./ManufacturingProcesses";
import { emptyProcessConfiguration, effectiveProcessAssignment, parseProcessConfiguration } from "../../manufacturing/process/assignments";
import type { ProcessConfiguration } from "../../manufacturing/process/assignments";

import { createAppliedManufacturingProjection } from "../../manufacturing/dimensions/applied";

const subscribeAppliedIdentity = () => () => {};
const serverAppliedIdentity = () => "local-project";

const STORAGE_KEY = "draftelm.panel-manufacturing.v1";
const inputClass = "mt-1 w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-sm";
const buttonClass = "rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-40";
interface Session { properties: PanelManufacturingDocument; syntheticExample: boolean }
interface EditingContext { source: FurnitureResult; properties: PanelManufacturingDocument }

export interface ManufacturingProjectHandle { snapshot: () => ManufacturingSessionSnapshot; area: ManufacturingArea; openArea: (area: ManufacturingArea) => void; openTechnical: () => void; openInspection: () => void; openTool: (tool: ProjectTool) => void }

export default function PanelManufacturingEditor({ projectIdentity, projectFileDirty=true,selectionEvent, unified = false, drawingOpen = false, onCloseDrawing, onAreaNavigate, result, activeId, onSelect, onPendingCount, initial, ref, onSnapshotChange }: { projectIdentity?: {id:string;name:string}; projectFileDirty?: boolean; selectionEvent?: PanelSelection; unified?: boolean; drawingOpen?: boolean; onCloseDrawing?: () => void; onAreaNavigate?: (area: ManufacturingArea) => void; initial?: ManufacturingSessionSnapshot; ref: Ref<ManufacturingProjectHandle>; onSnapshotChange: (signature: string) => void; result: FurnitureResult; activeId: string | null; onSelect: (ids: string[], activeId?: string) => void; onPendingCount: (count: number) => void }) {
  // Match prerender/hydration before exposing the browser-created random project ID.
  const appliedProjectId=useSyncExternalStore(subscribeAppliedIdentity,()=>projectIdentity?.id??"local-project",serverAppliedIdentity);
  const [inspectorCategory,setInspectorCategory]=useState<InspectorCategory>(initial?.drafts.find(p=>p.componentId===activeId)?.guided.question ?? "material");
  const [advancedCategory,setAdvancedCategory]=useState<InspectorCategory|null>(null);
  const [componentPickerOpen,setComponentPickerOpen]=useState(false);
  const [mode, setMode] = useState<"basic" | "advanced">(initial?.mode ?? "basic");
  const [technical, setTechnical] = useState<"advanced" | "library" | "local" | "source" | null>(unified && initial?.mode === "advanced" && initial.area === "panels" ? "advanced" : null);
  const closeTechnical = () => { setTechnical(null); setMode("basic"); };
  const [area, setArea] = useState<"panels" | "schedule" | "drawings">(initial?.area ?? "panels");
  const inspection = useRef<InspectionHandle>(null);
  const drawingReturn=useRef<{technical:typeof technical;trigger:HTMLElement|null;resume?:()=>void}|null>(null);
  const chooseArea = useCallback((value: ManufacturingArea) => {
    if(unified && value === "drawings") {
      drawingReturn.current={technical,trigger:window.document.activeElement instanceof HTMLElement?window.document.activeElement:null};
      if(technical){window.document.querySelector<HTMLDialogElement>('dialog[open]:has(.technical-surface)')?.close();setTechnical(null);}
      onAreaNavigate?.(value);return;
    }
    setArea(value);if(unified&&value!=="panels"){setTechnical(null);setMode("basic");}onAreaNavigate?.(value);
  }, [onAreaNavigate, unified, technical]);
  function closeDrawing() {
    const origin=drawingReturn.current;drawingReturn.current=null;onCloseDrawing?.();
    if(origin?.technical)setTechnical(origin.technical);origin?.resume?.();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(origin?.trigger?.isConnected&&origin.trigger.getClientRects().length)origin.trigger.focus({preventScroll:true});}));
  }
  const [catalogue, setCatalogue] = useState<ManufacturingCatalogue>(initial?.catalogue ?? { schemaVersion: 1, id: "local-manufacturing", entries: [] });
  const [process,setProcess] = useState<ProcessConfiguration|undefined>(initial?.process);
  const processConfig=useMemo(()=>process??emptyProcessConfiguration(),[process]);
  const processTools=useRef<ManufacturingProcessesHandle>(null);
  const [processUndo,setProcessUndo]=useState<{config:ProcessConfiguration;revision:string}[]>([]),[processRestore,setProcessRestore]=useState<{config:ProcessConfiguration;revision:string}[]>([]);
  function applyProcess(next:ProcessConfiguration){setProcessUndo(old=>[...old,{config:structuredClone(processConfig),revision:result.specificationRevision}]);setProcessRestore([]);setProcess(parseProcessConfiguration(next,result));}
  function undoProcess(){const previous=processUndo.at(-1);if(!previous||previous.revision!==result.specificationRevision)return;setProcessRestore(old=>[...old,{config:structuredClone(processConfig),revision:result.specificationRevision}]);setProcess(parseProcessConfiguration(previous.config,result));setProcessUndo(old=>old.slice(0,-1));}
  function restoreProcess(){const previous=processRestore.at(-1);if(!previous||previous.revision!==result.specificationRevision)return;setProcessUndo(old=>[...old,{config:structuredClone(processConfig),revision:result.specificationRevision}]);setProcess(parseProcessConfiguration(previous.config,result));setProcessRestore(old=>old.slice(0,-1));}
  const [libraryMessage, setLibraryMessage] = useState("");
  const [panelViews, setPanelViews] = useState<Record<string, { face: FaceKey; rotation: PanelViewRotation }>>(initial?.panelViews ?? {});
  const [session, setSession] = useState<Session | null>(initial ? { properties: initial.properties, syntheticExample: initial.syntheticExample } : null), [beforeExample, setBeforeExample] = useState<Session | null>(initial?.beforeExample ?? null);
  const [message, setMessage] = useState(""), [reviewed, setReviewed] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [action, setAction] = useState<ProjectAction | null>(null);
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<string[]>(initial?.drafts.map(p => p.componentId) ?? []), [formEpoch, setFormEpoch] = useState(0);
  const [navigationIntent, setNavigationIntent] = useState<PanelNavigationIntent | undefined>();
  const sourceReview = useRef<HTMLDivElement>(null);
  const [drawingRequest, setDrawingRequest] = useState<{ panelId: string; serial: number } | undefined>();
  const defaults = useMemo(() => result.geometryValid ? createPanelManufacturingDocument(result) : null, [result]);
  const properties = session?.properties ?? defaults;
  const validation = useMemo(() => properties ? validatePanelManufacturingDocument(properties, result) : null, [properties, result]);
  const stale = !!validation && !validation.valid;
  const applied = useMemo(()=>{if(!properties||stale||!result.geometryValid)return undefined;return createAppliedManufacturingProjection(result,properties,processConfig,appliedProjectId);},[result,properties,stale,processConfig,appliedProjectId]);
  const groups = useMemo(() => result.geometryValid ? manufacturingNavigationGroups(result) : [], [result]);
  const lastSelection = useRef<Record<string, string>>({});
  useEffect(() => { const group = groups.find(g => g.componentIds.includes(activeId ?? "")); if (group && activeId) { lastSelection.current[group.id] = activeId; const role = group.roles.find(r => r.componentIds.includes(activeId)); if (role) lastSelection.current[role.id] = activeId; } }, [activeId, groups]);
  const activeGroup = groups.find(g => g.componentIds.includes(activeId ?? "")) ?? groups[0];
  const activeRole = activeGroup?.roles.find(r => r.componentIds.includes(activeId ?? ""));
  const panelId = properties?.panels.some(p => p.componentId === activeId) ? activeId : null;
  function openContextualAdvanced() {
    setAdvancedCategory(inspectorCategory === "size" ? "material" : inspectorCategory);
    setMode("advanced"); setTechnical("advanced");
    // Focus existing controls after the retained surface moves into its dialog.
    // This is navigation only: the draft, scopes and command owners stay intact.
    const face = (panelViews[panelId ?? ""]?.face ?? "a").toUpperCase();
    const selector = inspectorCategory === "edge" ? '[aria-label="Selected edge treatment state"]' : inspectorCategory === "grain" ? '[aria-label="Panel grain orientation"]' : inspectorCategory === "face" ? `[aria-label="Face ${face} role"]` : inspectorCategory === "finish" ? `[aria-label="Face ${face} surface finish"]` : inspectorCategory === "details" ? '.technical-references-action' : '[aria-label="Manufacturer material codes"]';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const active = Array.from(window.document.querySelectorAll<HTMLElement>('[data-panel-form]')).find(node => node.dataset.panelForm === panelId && !node.hidden);
      const control = Array.from(active?.querySelectorAll<HTMLElement>(selector) ?? []).find(node => node.getClientRects().length > 0);
      control?.focus({ preventScroll: true }); control?.scrollIntoView({ block: "nearest" });
    }));
  }
  // Visited forms retain all pending fields, undo, edge selection and library proposals.
  // A stale source keeps the last valid context inaccessible until explicit review/reset.
  const [editing, setEditing] = useState<EditingContext | null>(() => defaults ? { source: result, properties: defaults } : null);
  if (properties && validation?.valid && (editing?.properties !== properties || editing?.source !== result)) setEditing({ source: result, properties });
  if (panelId && !visited.includes(panelId)) setVisited([...visited, panelId]);
  const editingGroups = useMemo(() => editing ? manufacturingNavigationGroups(editing.source) : [], [editing]);
  const pendingIds = Object.keys(pending).filter(id => pending[id]);
  const pendingCount = pendingIds.length;
  useEffect(() => { onPendingCount(pendingCount); }, [pendingCount, onPendingCount]);
  const reportDraft = useCallback((id: string, dirty: boolean) => {
    setPending(old => !!old[id] === dirty ? old : { ...old, [id]: dirty });
    // Capture the source even before Apply, so a geometry edit cannot rebind a pending draft.
    if (dirty && editing) setSession(old => old ?? { properties: editing.properties, syntheticExample: false });
  }, [editing]);
  const [drawing, setDrawing] = useState(initial?.drawing ?? { profile: manufacturingWorkflowProfile(getDrawingProfile()), baseProfileId: "furniture-workshop" });
  const draftSnapshots = useRef(new Map((initial?.drafts ?? []).map(p => [p.componentId, p])));
  const [draftVersion, setDraftVersion] = useState(0);
  const reportRecovery = useCallback((snapshot: PanelDraftRecovery, dirty: boolean) => {
    const old = draftSnapshots.current.get(snapshot.componentId);
    if (dirty ? manufacturingFingerprint(old ?? null) === manufacturingFingerprint(snapshot) : !old) return;
    if (dirty) draftSnapshots.current.set(snapshot.componentId, snapshot); else draftSnapshots.current.delete(snapshot.componentId);
    setDraftVersion(v => v + 1);
  }, []);
  const capture = useCallback((): ManufacturingSessionSnapshot => {
    if (!properties) throw new Error("Correct the Design inputs before saving a complete project.");
    return structuredClone({ properties, syntheticExample: session?.syntheticExample ?? false, beforeExample, catalogue, panelViews, drawing, mode, area, drafts: [...draftSnapshots.current.values()],...(process?{process}:{}) });
  }, [properties, session?.syntheticExample, beforeExample, catalogue, panelViews, drawing, mode, area,process]);
  useImperativeHandle(ref, () => ({ snapshot: capture, area, openArea: chooseArea, openTechnical: () => { setAdvancedCategory(null); setMode("advanced"); setTechnical("advanced"); }, openInspection: () => inspection.current?.open("bom"), openTool: setTechnical }), [capture, area, chooseArea]);
  useEffect(() => { if (properties) onSnapshotChange(manufacturingFingerprint(capture())); }, [capture, draftVersion, onSnapshotChange, properties]);
  const input: ManufacturingDrawingInput | undefined = useMemo(() => properties ? { properties, appliedProcess:{projectId:appliedProjectId,configuration:processConfig}, requestedPanelIds: panelId ? [panelId] : [], syntheticExample: session?.syntheticExample ?? false, panelViews: panelId ? { [panelId]: panelViews[panelId] ?? { face: "a", rotation: 0 } } : {} } : undefined, [properties, panelId, session?.syntheticExample, panelViews, processConfig, appliedProjectId]);
  function navigate(request: PanelNavigationRequest) {
    if (!canNavigateManufacturing(request, result, properties)) { setMessage("Review inputs changed. Review the current source and applied specifications before opening this issue."); return; }
    // Release native inertness before the existing field-focus effect runs.
    if(unified) document.querySelectorAll<HTMLDialogElement>('dialog.workspace-dialog[open]:has(.inspection-layout), dialog.workspace-dialog[open]:has([aria-label="Engineering drawings"])').forEach(dialog=>dialog.close());
    chooseArea("panels");
    if (request.componentId) { onSelect([request.componentId], request.componentId); setNavigationIntent(old => ({ ...request, serial: (old?.serial ?? 0) + 1 })); }
    else { setNavigationIntent(undefined); requestAnimationFrame(() => { sourceReview.current?.focus(); sourceReview.current?.scrollIntoView({ block: "nearest" }); }); }
  }
  function clearDrafts() { setNavigationIntent(undefined); draftSnapshots.current.clear(); setDraftVersion(v => v + 1); setPending({}); setVisited([]); setFormEpoch(n => n + 1); }
  function replacement(title: string, description: string, run: () => void) {
    setAction({ title, description: `${description}\n${pendingCount ? `This will discard pending drafts on ${pendingCount} panel(s): ${pendingIds.join(", ")}.` : "No pending panel property drafts will be discarded."}\nPanel-form undo history, bulk reviews and unfinished library-entry forms will also reset. Locally saved records are unchanged until you explicitly save again.`, run });
  }
  function changed(next: PanelManufacturingDocument, count: number) {
    setNavigationIntent(undefined);
    if (!session?.syntheticExample && hasSyntheticCatalogue(next)) setBeforeExample(session);
    setSession({ properties: next, syntheticExample: (session?.syntheticExample ?? false) || hasSyntheticCatalogue(next) });
    setMessage(`Applied provisional properties to ${count} explicitly selected panel${count === 1 ? "" : "s"} in this project. Use Save project to download the full project.`);
    // Applying regenerates from authoritative properties; drawing navigation stays explicit.
  }
  function example() {
    if (!properties || !panelId || stale) return;
    try { const next = syntheticPanelExample(properties, result, panelId); setBeforeExample(session); clearDrafts(); setSession({ properties: next, syntheticExample: true }); setMessage(`Synthetic example applied only to ${panelId}. No manufacturing or purchasing approval.`); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Example unavailable."); }
  }
  function save() {
    try { if (!properties || stale || pendingCount) throw new Error("Apply or restore pending drafts and review stale properties before saving locally."); window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, properties, syntheticExample: session?.syntheticExample ?? false })); setSavedSnapshot(manufacturingFingerprint(properties)); setMessage("Applied manufacturing properties saved in this browser with their engineering revision. Cabinet dimensions and pending forms are not part of this save."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Browser storage is unavailable."); }
  }
  function load() {
    try { const value = window.localStorage.getItem(STORAGE_KEY); if (!value) throw new Error("No manufacturing properties have been saved locally."); const next = parsePanelPropertyStorage(value, result); clearDrafts(); setSession(next); setReviewed(""); setSavedSnapshot(manufacturingFingerprint(next.properties)); setMessage("Saved applied properties loaded. Stale data requires explicit review before drawing/export."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Saved properties could not be loaded."); }
  }
  function rebase() {
    try { if (!properties || reviewed !== result.specificationRevision) return; const next = rebasePanelManufacturing(properties, result); if(process){const ids=new Set(next.document.panels.map(p=>p.componentId));setProcess({...process,assignments:process.assignments.map(a=>({...a,scope:{...a.scope,componentIds:a.scope.componentIds.filter(id=>ids.has(id))}})).filter(a=>a.scope.componentIds.length)});} clearDrafts(); setSession({ properties: next.document, syntheticExample: session?.syntheticExample ?? false }); setReviewed(""); setMessage(`Carried ${next.retained.length} surviving occurrences as provisional. Reset ${next.reset.length} incompatible bindings; removed ${next.removed.length} deleted IDs. No prior approval is transferred.`); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Properties need further review."); }
  }
  const missing = validation?.diagnostics.filter(d => d.code === "unresolved-property").length ?? 0;
  const unresolvedPanels = new Set(validation?.diagnostics.filter(d => d.code === "unresolved-property" || d.code === "provisional-property").map(d => d.componentId).filter(Boolean)).size;
  const provisional = validation?.diagnostics.filter(d => d.code === "provisional-property").length ?? 0;
  const componentGroups = mode === "basic" && <div role="group" aria-label="Manufacturing component groups" className="flex flex-wrap gap-2">{groups.map(g => <button type="button" key={g.id} disabled={stale} aria-pressed={activeGroup?.id === g.id} className={`rounded-lg border px-3 py-2 text-left ${activeGroup?.id === g.id ? "border-blue-300/60 bg-blue-300/10" : "border-white/15"}`} onClick={() => { const remembered = lastSelection.current[g.id]; const id = g.componentIds.includes(panelId ?? "") ? panelId! : remembered && g.componentIds.includes(remembered) ? remembered : g.componentIds[0]; onSelect([id], id); }}><strong className="text-sm">{g.label}</strong><span className="ml-2 text-xs text-blue-200">{g.quantity} {g.quantity === 1 ? "panel" : "panels"}</span><span className="sr-only">{g.description}</span></button>)}</div>;
  const componentSelection = <>
      {unified && componentGroups}
      {mode === "basic" && activeGroup && activeGroup.roles.length > 1 && <div role="group" aria-label="Component roles" className="mt-2 flex flex-wrap items-center gap-2"><span className="text-xs text-slate-400">View role</span>{activeGroup.roles.map(role => <button type="button" key={role.id} aria-pressed={activeRole?.id === role.id} disabled={stale} className={activeRole?.id === role.id ? "rounded-lg border border-blue-300/60 bg-blue-300/10 px-3 py-1 text-xs" : "rounded-lg border border-white/15 px-3 py-1 text-xs"} onClick={() => { const remembered = lastSelection.current[role.id]; const id = role.componentIds.includes(panelId ?? "") ? panelId! : remembered && role.componentIds.includes(remembered) ? remembered : role.componentIds[0]; onSelect([id], id); }}>{role.label} · {role.quantity}</button>)}</div>}
      <label className="mt-3 block text-xs">{unified ? "Physical panel (all groups)" : mode === "basic" ? "Inspect a panel from this group" : "Selected physical panel"}<select aria-label="Manufacturing panel occurrence" className={inputClass} value={panelId ?? ""} disabled={!result.geometryValid} onChange={e => { onSelect(e.target.value ? [e.target.value] : [], e.target.value || undefined); setReviewed(""); }}><option value="">Choose a panel</option>{defaults?.panels.filter(p => unified || mode === "advanced" || (activeRole ?? activeGroup)?.componentIds.includes(p.componentId)).map(p => <option key={p.componentId} value={p.componentId}>{unified ? inspectorPanelName(result,p.componentId) : `${result.assemblies.find(a => a.id === p.assemblyId)?.name} / ${result.components.find(c => c.id === p.componentId)?.name}`}</option>)}</select></label>
  </>;
  return <>
    <div className="manufacturing-setup-zone" id="workspace-manufacturing-editor">
    {unified && <header className="context-inspector-heading"><WorkspaceIcon name="manufacturing"/><div><h2>Manufacturing</h2><p>Selected component requirements</p></div><button type="button" className="inspector-choose-component" onClick={()=>setComponentPickerOpen(true)}>Choose component</button></header>}
    <h2 className="sr-only">Prepare your panels</h2>
    <div className="my-3"><WorkspaceTabs compact id="manufacturing-area" label="Manufacturing views" value={area} onChange={chooseArea} items={[{ id: "panels", label: "Panel setup" }, { id: "schedule", label: "Schedule" }, { id: "drawings", label: "Drawings & PDF" }]} /></div>
    <div ref={sourceReview} tabIndex={-1} className="mb-4 rounded-xl border border-amber-300/25 bg-amber-300/5 px-3 py-2 text-xs text-amber-100" aria-label="Manufacturing information status">
      <strong>{stale ? "Design changed — manufacturing review required" : unified ? `${unresolvedPanels} panels need review` : `${unresolvedPanels} panels need manufacturing information`}</strong>
      <span className="ml-2 text-xs">Not approved for manufacture.</span>
      {pendingCount > 0 && <p role="status" className="mt-2 text-xs">{pendingCount} panel draft(s) retained in this session. Drawings and schedules show applied values only.</p>}
      <details id="workspace-source-details" open={unified || undefined} className={unified ? "technical-offstage" : "mt-2 text-xs"}><summary>Outstanding property details and retained drafts</summary>{unified && <><p className="mt-3">{configurationText(result.specificationRevision)}</p><TechnicalReference label="Engineering revision" value={result.specificationRevision} />{properties && <TechnicalReference label="Applied specification" value={manufacturingFingerprint(properties)} />}</>}<p className="mt-2">Materials, hardware, fixings, loads and stability require engineering review. Missing values never mean no treatment.</p><p className="mt-2">{missing} missing property entries; {provisional} provisional entries.</p><p className="mt-2 engineering-identifier">Pending panel IDs: {pendingIds.join(", ") || "None"}</p><ul className="mt-2 max-h-60 space-y-2 overflow-auto">{validation?.diagnostics.map((d, i) => <li key={i} className="break-words">{d.componentId ? `${d.componentId}: ` : ""}{d.message}</li>)}</ul></details>
    </div>
    {session?.syntheticExample && <p role="status" className="mb-4 rounded-lg border border-amber-300/40 bg-amber-300/10 p-3 text-sm text-amber-100">SYNTHETIC EXAMPLE ACTIVE — sample properties only. Drawings/PDF are labelled. Manufacturing readiness and approved purchasing remain false.</p>}
    {message && <p role="status" className="my-3 text-sm text-blue-200">{message}</p>}
    <section role="tabpanel" id="manufacturing-area-panel-panels" aria-labelledby="manufacturing-area-tab-panels" hidden={area !== "panels"}>
    <section aria-label="Panel manufacturing properties" className="ui-form-surface rounded-2xl border border-blue-300/20 bg-white/[0.03] p-3">
      <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="sr-only">Panel setup</h3>{!unified && componentGroups}<div hidden={unified&&mode==="basic"} role="group" aria-label="Manufacturing editor mode" className="flex gap-2">{(["basic", "advanced"] as const).map(value => <button key={value} type="button" aria-pressed={mode === value} className={`${buttonClass} ${mode === value ? "bg-blue-300/15 text-blue-200" : ""}`} onClick={() => { setAdvancedCategory(null); setMode(value); if (unified) setTechnical(value === "advanced" ? "advanced" : null); }}>{value === "basic" ? "Basic" : "Advanced"}</button>)}</div></div>

      {unified ? <>{selectionEvent && selectionEvent.ids.length > 1 && <p className="text-xs">{selectionEvent.ids.length} physical panels selected. Inspecting the active panel; proposal scope is separate.</p>}<WorkspaceDialog open={componentPickerOpen} title="Choose physical component" size="focused" description="Select an exact panel from the model, assembly tree, BOM or this list. Selection does not broaden an existing proposal." onClose={()=>setComponentPickerOpen(false)}>{componentSelection}</WorkspaceDialog></> : componentSelection}

      {!result.geometryValid && <p className="mt-4 text-amber-200">Correct the Design inputs to edit properties. Existing drafts are retained.</p>}
      {stale && <div role="alert" className="mt-4 rounded-xl border border-amber-300/30 p-4 text-sm text-amber-100"><strong>Manufacturing properties need review: the engineering model or binding changed.</strong><p className="mt-2">Applied values and pending drafts are retained against the earlier source. Drawings/export are withheld. Review surviving physical IDs and orientation; carrying applied values forward discards pending drafts after confirmation.</p><details className="mt-3"><summary>Panel IDs to review</summary><p className="mt-2 engineering-identifier text-xs">{properties?.panels.map(p => p.componentId).join(", ")}</p></details><label className="mt-3 flex gap-2"><input aria-label="Reviewed surviving panel identities and orientation" type="checkbox" checked={reviewed === result.specificationRevision} onChange={e => setReviewed(e.target.checked ? result.specificationRevision : "")} />I reviewed the surviving panel IDs and physical orientation for this engineering revision.</label><button type="button" className={`${buttonClass} mt-3`} disabled={reviewed !== result.specificationRevision || !result.geometryValid} onClick={() => replacement("Carry reviewed applied values?", "Rebind compatible applied values as provisional to the current engineering source. Pending drafts cannot be automatically transferred to changed geometry.", rebase)}>Carry reviewed edits as provisional</button></div>}
      {!panelId && result.geometryValid && !stale && <p className="mt-4 text-slate-300">Choose a physical panel above or in Design to begin.</p>}
      {panelId&&!stale&&<section className="process-context" aria-label="Component manufacturing process"><strong>Manufacturing process</strong><p>{effectiveProcessAssignment(processConfig,panelId)?`${effectiveProcessAssignment(processConfig,panelId)!.profile.entry.name} · v${effectiveProcessAssignment(processConfig,panelId)!.profile.entry.profile.pin.version} · ${effectiveProcessAssignment(processConfig,panelId)!.scope.kind} assignment`:"No process profile assigned"} · unverified</p><button type="button" className={buttonClass} onClick={()=>processTools.current?.openAssignment(panelId)}>Configure manufacturing process</button></section>}
      {editing && <div hidden={stale || !result.geometryValid} inert={stale || !result.geometryValid}>{editing.properties.panels.filter(p => visited.includes(p.componentId)).map(record => <div key={`${formEpoch}:${record.componentId}`} hidden={panelId !== record.componentId} inert={panelId !== record.componentId} data-panel-form={record.componentId}>
        <PanelPropertyForm appliedOccurrence={applied?.occurrences.find(o=>o.occurrenceId===record.componentId)} advancedCategory={advancedCategory} inspectorCategory={inspectorCategory} onInspectorCategory={setInspectorCategory} onSource={()=>setTechnical("source")} onAdvanced={openContextualAdvanced} unified={unified} projectFileDirty={projectFileDirty} navigationIntent={panelId === record.componentId ? navigationIntent : undefined} recovery={formEpoch === 0 ? initial?.drafts.find(p => p.componentId === record.componentId) : undefined} onRecovery={reportRecovery} diagnostics={validation?.diagnostics ?? []} group={editingGroups.find(g => g.componentIds.includes(record.componentId))!} currentRevision={result.specificationRevision} sourceCurrent={!stale && result.geometryValid} displayView={panelViews[record.componentId] ?? { face: "a", rotation: 0 }} catalogue={catalogue} onCatalogueChange={setCatalogue} onDrawingViewChange={v => setPanelViews(old => ({ ...old, [record.componentId]: v }))} mode={mode} record={record} source={editing.source} document={editing.properties} syntheticExample={session?.syntheticExample ?? false} onDraftStatus={reportDraft} onSave={changed} onRequestApply={(ids, apply) => {
          const conflicts = ids.filter(id => id !== record.componentId && pending[id]);
          if (conflicts.length) setAction({ title: "Replace other panels' pending drafts?", description: `The reviewed bulk update also targets pending drafts on: ${conflicts.join(", ")}. Confirming replaces those drafts with the applied proposal. Other panel drafts and locally saved records are unchanged.`, run: apply });
          else apply();
        }} />
      </div>)}</div>}
      {panelId && !stale && <button type="button" className={`${buttonClass} mt-4`} onClick={() => { setDrawingRequest(r => ({ panelId, serial: (r?.serial ?? 0) + 1 })); chooseArea("drawings"); document.getElementById(unified ? "workspace-drawings-launcher" : "manufacturing-area-tab-drawings")?.focus(); }}>View this panel&apos;s manufacturing drawing</button>}
      <details id="workspace-local-tools" open={unified || undefined} className={unified ? "technical-offstage" : "mt-5 rounded-xl border border-white/10 p-4 text-sm"}><summary>Save locally, load & examples</summary>
        <p className="mt-3 text-xs text-slate-400">Apply updates this project. Save locally keeps applied panel properties in this browser, not cabinet dimensions, library edits or pending drafts. These are separate from drawing preferences and library saves.</p>
        <p role="status" className="mt-2 text-xs text-blue-200">{properties && savedSnapshot === manufacturingFingerprint(properties) ? "Current applied properties match the local save loaded or written this session." : "Current applied properties have not been saved locally in this session."}</p>
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={buttonClass} disabled={!properties || stale || pendingCount > 0} onClick={save}>Save applied properties locally</button><button type="button" className={buttonClass} disabled={!result.geometryValid} onClick={() => replacement("Load locally saved properties?", "Replace applied project properties with the saved document. Geometry bindings will be checked.", load)}>Load saved properties</button><button type="button" className={buttonClass} onClick={() => replacement("Reset all panel properties?", "Reset this project's panel properties to unspecified/provisional source defaults. No material, finish or edging is approved by this reset.", () => { clearDrafts(); setSession(null); setBeforeExample(null); setReviewed(""); setMessage("Active properties reset to unspecified defaults. Local saves are unchanged."); })}>Reset all panel properties</button></div>
        {pendingCount > 0 && <p className="mt-2 text-xs text-amber-200">Apply or restore pending drafts on every listed panel before saving locally.</p>}
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={buttonClass} disabled={!properties || !panelId || stale || session?.syntheticExample} onClick={() => replacement("Try a synthetic panel example?", "Apply illustrative grain, face, finish and edging to the selected panel. All examples remain labelled and unapproved.", example)}>Try synthetic example on this panel</button>{session?.syntheticExample && <button type="button" className={buttonClass} onClick={() => replacement("Exit synthetic example and restore?", "Restore the pre-example applied properties, or source defaults if no earlier session exists.", () => { clearDrafts(); setSession(beforeExample); setBeforeExample(null); setMessage("Synthetic example exited; previous applied properties restored."); })}>Exit synthetic example and restore</button>}</div>
      </details>
      <details id="workspace-library-tools" open={unified || undefined} className={unified ? "technical-offstage" : "mt-4 rounded-lg border border-white/10 p-3 text-sm"}><summary>Manufacturing libraries · {catalogue.entries.length} product versions · {catalogue.processProfiles?.length??0} process versions</summary><button type="button" className={buttonClass} onClick={()=>processTools.current?.openLibrary()}>Manufacturing process library</button><p className="mt-2 text-xs text-slate-400">Local project/company proposals. Create entries beside material, face finish or selected-edge controls. New versions never replace pinned applied definitions. Save libraries separately for reuse.</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" className={buttonClass} onClick={() => { try { window.localStorage.setItem("draftelm.manufacturing-catalogue.v1", JSON.stringify(catalogue)); setLibraryMessage("Versioned libraries saved locally. Panel drafts were not applied."); } catch { setLibraryMessage("Local catalogue storage is unavailable."); } }}>Save libraries locally</button><button type="button" className={buttonClass} onClick={() => { try { const raw = window.localStorage.getItem("draftelm.manufacturing-catalogue.v1"); if (!raw) throw new Error("No manufacturing library has been saved."); setCatalogue(mergeManufacturingCatalogue(catalogue, parseManufacturingCatalogue(raw), properties ? collectCatalogueReferences(properties) : [],processConfig.assignments.map(a=>a.profile))); setLibraryMessage("Library versions merged. Pinned panel references and pending drafts are unchanged."); } catch (e) { setLibraryMessage(e instanceof Error ? e.message : "Library could not be loaded."); } }}>Load libraries</button></div>{libraryMessage && <p role="status" className="mt-2 text-xs text-blue-200">{libraryMessage}</p>}</details>
    </section>
    </section>
    </div>
    <div className="legacy-manufacturing-schedule" role="tabpanel" id="manufacturing-area-panel-schedule" aria-labelledby="manufacturing-area-tab-schedule" hidden={area !== "schedule"}><ManufacturingSchedule applied={applied} properties={properties} source={result} syntheticExample={session?.syntheticExample ?? false} activeId={activeId} onNavigate={navigate} /></div>
    {unified ? <DrawingReviewWorkspace open={drawingOpen} onClose={closeDrawing}><DrawingPanel projectIdentity={projectIdentity} dialog onNavigate={navigate} panelViews={panelViews} settings={drawing} onSettingsChange={setDrawing} result={result} manufacturingInput={input} requestedManufacturingDrawing={drawingRequest} mode="drawings" pendingCount={pendingCount} /></DrawingReviewWorkspace> : <div className="manufacturing-drawing-zone" hidden={area !== "drawings"}>
      <DrawingPanel projectIdentity={projectIdentity} onNavigate={navigate} panelViews={panelViews} settings={drawing} onSettingsChange={setDrawing} result={result} manufacturingInput={input} requestedManufacturingDrawing={drawingRequest} mode="drawings" pendingCount={pendingCount} />
    </div>}
    {unified && <WorkspaceDialog open={technical !== null} className={technical === "advanced" ? "contextual-advanced-dialog" : ""} size={technical === "advanced" && !advancedCategory ? "large" : "focused"} title={technical === "source" ? "Source & revision details" : technical === "library" ? "Company / project library" : technical === "local" ? "Legacy local tools" : advancedCategory ? `${advancedCategory === "edge" ? "Edging" : advancedCategory === "face" ? "Faces" : advancedCategory[0].toUpperCase()+advancedCategory.slice(1)} properties` : "Advanced manufacturing settings"} description={`${technical === "advanced" && panelId ? inspectorPanelName(result,panelId)+" · " : ""}Existing drafts retained. Review and explicit Apply required; closing applies nothing.`} onClose={closeTechnical}>{technical === "advanced" && <div className="advanced-context-navigation" role="navigation" aria-label="Advanced property views"><strong>{advancedCategory ? `${advancedCategory === "edge" ? "Edging" : advancedCategory === "face" ? "Faces" : advancedCategory[0].toUpperCase()+advancedCategory.slice(1)} details` : "Full Advanced editor"}</strong><div>{(["material","edge","grain","face","finish","details"] as const).map(category=><button key={category} type="button" aria-pressed={advancedCategory===category} onClick={()=>setAdvancedCategory(category)}>{category==="edge"?"Edging":category==="face"?"Faces":category[0].toUpperCase()+category.slice(1)}</button>)}<button type="button" aria-pressed={advancedCategory===null} onClick={()=>setAdvancedCategory(null)}>Full Advanced editor</button></div><p>{panelId?inspectorPanelName(result,panelId):"Choose a physical component"} · same draft and exact target set.</p><button type="button" onClick={()=>setComponentPickerOpen(true)}>Choose component</button></div>}<RetainedSurface open={technical !== null} selector={technical === "source" ? "#workspace-source-details" : technical === "library" ? "#workspace-library-tools" : technical === "local" ? "#workspace-local-tools" : "#workspace-manufacturing-editor"} className="technical-surface" /></WorkspaceDialog>}
    {unified && <><UnifiedInspector applied={applied} source={result} properties={properties} activeId={activeId} onNavigate={navigate} /><UnifiedInspectionDock applied={applied} processContext={{config:processConfig,projectId:projectIdentity?.id??"local-project",onOpen:(id,path,proof)=>{if(!properties||stale||proof!==processIssueProof(result,properties,processConfig)){setMessage("Process issue changed. Inspect the current applied process requirements.");return;}window.document.querySelector<HTMLDialogElement>('dialog[open]:has(.inspection-layout)')?.close();if(path.startsWith("surfaceTreatments/")||path==="material"||path==="grain"){
const target:PanelNavigationRequest["target"]=path.startsWith("surfaceTreatments/")?{category:"finish",face:path.endsWith("/b")?"b":"a"}:path==="material"?{category:"material"}:{category:"grain"};navigate({...createManufacturingReview(result,properties).proof,componentId:id,target});
}else processTools.current?.openAssignment(id,path);}}} onPanelDrawing={(id,resume)=>{if(stale||!properties?.panels.some(p=>p.componentId===id))return;window.document.querySelector<HTMLDialogElement>('dialog[open]:has(.inspection-layout)')?.close();onSelect([id],id);setDrawingRequest(old=>({panelId:id,serial:(old?.serial??0)+1}));chooseArea("drawings");if(drawingReturn.current)drawingReturn.current.resume=resume;}} ref={inspection} selectionEvent={selectionEvent} source={result} properties={properties} activeId={activeId} syntheticExample={session?.syntheticExample ?? false} onSelect={onSelect} onNavigate={navigate} /></>}
    {editing&&<ManufacturingProcesses ref={processTools} source={result.geometryValid?result:editing.source} document={properties??editing.properties} catalogue={catalogue} config={processConfig} projectId={projectIdentity?.id??"local-project"} activeId={panelId} sourceCurrent={!stale&&result.geometryValid} onCatalogue={setCatalogue} onApply={applyProcess} onSelect={onSelect} canUndo={processUndo.at(-1)?.revision===result.specificationRevision} canRestore={processRestore.at(-1)?.revision===result.specificationRevision} onUndo={undoProcess} onRestore={restoreProcess}/> }
    {action && <ConfirmProjectAction action={action} onClose={() => setAction(null)} />}
  </>;
}
