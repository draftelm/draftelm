"use client";

import dynamic from "next/dynamic";
import { useCallback, useSyncExternalStore, useMemo, useState, useRef } from "react";
import { createDemoChestSpecification, generateFurniture } from "../../furniture";
import { createPreviewModel, PANEL_STYLES, selectPanels } from "./viewerGeometry";
import type { PanelRole, PanelSelection } from "./viewerGeometry";
import UnifiedPartsTree from "./UnifiedPartsTree";
import { taskArea, unifiedFlag } from "./unifiedWorkspace";
import type { ManufacturingArea, UnifiedTask } from "./unifiedWorkspace";
import "./unified-workspace.css";
import "./workspace-tokens.css";
import "./professional-workspace.css";
import "./contextual-inspector.css";
import "./advanced-inspection.css";
import "../presentation/forms.css";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import ManualMovementControls from "./ManualMovementControls";
import { EMPTY_MANUAL_OFFSETS, manualOffsetFor, reconcileManualInspection, setManualOffset, ZERO_MANUAL_OFFSET } from "./manualInspection";
import type { ManualInspectionState, ManualOffset } from "./manualInspection";
import ModelToolsPanel from "./ModelToolsPanel";
import WorkspaceNavigation from "./WorkspaceNavigation";
import WorkspaceMenu from "./WorkspaceMenu";
import WorkspaceIcon from "./WorkspaceIcon";
import ComponentInspector from "./ComponentInspector";
import FurnitureBOM from "./FurnitureBOM";
import ViewerBoundary from "./ViewerBoundary";
import DrawerControls from "./DrawerControls";
import ExplosionControls from "./ExplosionControls";
import PanelManufacturingEditor from "./PanelManufacturingEditor";
import type { ManufacturingProjectHandle } from "./PanelManufacturingEditor";
import ProjectFileControls from "./ProjectFileControls";
import type { DraftelmProjectFile, ManufacturingSessionSnapshot, ProjectContent } from "../../project/projectFile";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import { manufacturingFingerprint } from "../../manufacturing";
import WorkspaceTabs from "./WorkspaceTabs";
import ConfirmProjectAction from "./ConfirmProjectAction";
import type { ExplosionMode } from "./explosion";
import { clampDemoTravel, clampOpening, DEFAULT_DEMO_TRAVEL_MM, drawerSelection, groupDrawerPanels, reconcileDrawerPositions, resetDrawerPositions, setDrawerOpening } from "./drawerMotion";
import type { DrawerPositions } from "./drawerMotion";

const FurnitureCanvas = dynamic(() => import("./FurnitureCanvas"), { ssr: false, loading: () => <p className="p-8 text-slate-400">Loading 3D viewer…</p> });
const DEFAULT_INPUTS = { width: "900", height: "850", depth: "500", drawerCount: "4" };
const ALL_LAYERS: Record<PanelRole, boolean> = { carcass: true, box: true, front: true, back: true };
const FIELDS = [
  { key: "width", label: "Carcass width", unit: "mm" },
  { key: "height", label: "Carcass height", unit: "mm" },
  { key: "depth", label: "Carcass depth", unit: "mm" },
  { key: "drawerCount", label: "Drawer count", unit: "drawers" },
] as const;
const numeric = (value: string) => value.trim() === "" ? NaN : Number(value);

const subscribeWorkspaceFlag = (changed: () => void) => { window.addEventListener("popstate", changed); return () => window.removeEventListener("popstate", changed); };

export default function FurniturePreview() {
  const [session, setSession] = useState<{ file: DraftelmProjectFile | null; epoch: number }>({ file: null, epoch: 0 });
  const flag = useSyncExternalStore(subscribeWorkspaceFlag, () => unifiedFlag(window.location.search, process.env.NEXT_PUBLIC_DRAFTELM_UNIFIED_WORKSPACE), () => unifiedFlag("",process.env.NEXT_PUBLIC_DRAFTELM_UNIFIED_WORKSPACE));
  const [override, setUnified] = useState<boolean | null>(null);
  const unified = override ?? flag;
  return <div className={unified ? "unified-workspace" : "legacy-workspace"}>{!unified && <div className="workspace-feature-control"><button type="button" aria-pressed={false} onClick={() => setUnified(true)}>Try light workspace</button></div>}<FurnitureProjectSession unified={unified} onOriginal={()=>setUnified(false)} key={session.epoch} initialFile={session.file ?? undefined} onReplace={file => setSession(old => ({ file, epoch: old.epoch + 1 }))} /></div>;
}
function FurnitureProjectSession({ unified, initialFile, onReplace, onOriginal }: { unified: boolean; initialFile?: DraftelmProjectFile; onReplace: (file: DraftelmProjectFile | null) => void; onOriginal: () => void }) {
  const [identity, setIdentity] = useState(() => initialFile?.identity ?? { id: `draftelm-${Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, "0")).join("")}`, name: "Chest of drawers" });
  const [sourceSpecification, setSourceSpecification] = useState(initialFile?.specification ?? createDemoChestSpecification());
  const initialManufacturing: ManufacturingSessionSnapshot | undefined = initialFile ? { ...initialFile.manufacturing, drafts: initialFile.recovery?.panels ?? [] } : undefined;
  const manufacturing = useRef<ManufacturingProjectHandle>(null);
  const [editorSignature, setEditorSignature] = useState(initialManufacturing ? manufacturingFingerprint(initialManufacturing) : "");
  const reportSnapshot = useCallback((signature: string) => setEditorSignature(signature), []);
  const [workspace, setWorkspace] = useState<"design" | "manufacturing">(initialFile?.presentation.workspace ?? "design");
  const [unifiedTask, setUnifiedTask] = useState<UnifiedTask>(initialFile?.presentation.workspace === "manufacturing" ? "manufacturing" : "design");
  const [modelExpanded,setModelExpanded] = useState(false);
  const [treeCollapsed,setTreeCollapsed]=useState(false),[inspectorCollapsed,setInspectorCollapsed]=useState(false);
  const [drawingOpen,setDrawingOpen]=useState(initialManufacturing?.area === "drawings");
  const [projectFileDirty,setProjectFileDirty]=useState(!initialFile);
  const [cameraMode,setCameraMode]=useState<"automatic"|"manual">("automatic");
  const [fitRequest,setFitRequest]=useState({serial:0,selectionOnly:false});
  const [toolsOpen, setToolsOpen] = useState(false);
  const [partsOpen,setPartsOpen] = useState(false);
  const [mobileContext,setMobileContext] = useState<"model"|"component">("component");
  const onAreaNavigate = useCallback((area: ManufacturingArea) => { if(area === "drawings"){setDrawingOpen(true);return;}setDrawingOpen(false);if(area==="panels"){setInspectorCollapsed(false);setModelExpanded(false);setMobileContext("component");}setWorkspace("manufacturing");setUnifiedTask(area === "schedule" ? "inspect" : "manufacturing"); }, []);
  function changeWorkspace(value: "design" | "manufacturing") { setWorkspace(value); const area = manufacturing.current?.area; setDrawingOpen(value === "manufacturing" && area === "drawings");setUnifiedTask(value === "design" ? "design" : area === "schedule" ? "inspect" : "manufacturing"); }
  function selectTask(task: UnifiedTask) { if(task === "drawings"){manufacturing.current?.openArea("drawings");setDrawingOpen(true);return;}setDrawingOpen(false);setUnifiedTask(task);setWorkspace(task === "design" ? "design" : "manufacturing");if(task !== "design")manufacturing.current?.openArea(taskArea(task)); }
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingPanels, setPendingPanels] = useState(0);
  const reportPending = useCallback((count: number) => setPendingPanels(count), []);
  const [inputs, setInputs] = useState(sourceSpecification ? { width: String(sourceSpecification.dimensions.width), height: String(sourceSpecification.dimensions.height), depth: String(sourceSpecification.dimensions.depth), drawerCount: String(sourceSpecification.drawerCount) } : DEFAULT_INPUTS);
  const [requestedSelection, setRequestedSelection] = useState<PanelSelection>(initialFile ? { ids: initialFile.presentation.selectedIds, activeId: initialFile.presentation.activeId } : { ids: ["chest/drawer-1/front"], activeId: "chest/drawer-1/front" });
  const [visible, setVisible] = useState(ALL_LAYERS);
  const [resetKey, setResetKey] = useState(0);
  const [drawerPositions, setDrawerPositions] = useState<DrawerPositions>({});
  const [travelInput, setTravelInput] = useState(String(DEFAULT_DEMO_TRAVEL_MM));
  const [explosionMode, setExplosionMode] = useState<ExplosionMode>("assembly");
  const [explosionAmount, setExplosionAmount] = useState(0);
  const [explosionBusy, setExplosionBusy] = useState(false);
  const [rendererReady, setRendererReady] = useState(false);
  const rendererStatus = useCallback((ready: boolean) => { setRendererReady(ready); if (!ready) setExplosionBusy(false); }, []);
  const { specification, result, model } = useMemo(() => {
    const specification = sourceSpecification ? structuredClone(sourceSpecification) : createDemoChestSpecification();
    specification.dimensions = { width: numeric(inputs.width), height: numeric(inputs.height), depth: numeric(inputs.depth) };
    specification.drawerCount = numeric(inputs.drawerCount);
    const result = generateFurniture(specification);
    return { specification, result, model: createPreviewModel(result) };
  }, [inputs, sourceSpecification]);
  const [manualState, setManualState] = useState<ManualInspectionState>(() => ({ sourceRevision: result.specificationRevision, offsets: EMPTY_MANUAL_OFFSETS }));
  const [inspectionActive, setInspectionActive] = useState(false);
  const [manualStatus, setManualStatus] = useState("Inspection positions only · no engineering changes.");
  const occurrenceIds = model.panels.map(p => p.component.id);
  const componentLabels = Object.fromEntries(model.panels.map(p => {
    const side = ({ left: "Left", right: "Right", "box-front": "Internal front", rear: "Rear" } as Record<string, string>)[p.component.id.split("/").at(-1)!];
    return [p.component.id, `${panelLabel(result, p.component.id)}${side ? ` · ${side}` : ""}`];
  }));
  const inspection = reconcileManualInspection(manualState, result.specificationRevision, occurrenceIds);
  // Reconcile before children render, so a changed source never displays stale transforms.
  if (inspection !== manualState) {
    setManualState(inspection);
    setManualStatus("Geometry changed · manual offsets cleared for changed or removed components.");
  }
  const manualOffsets = inspection.offsets;
  const movedCount = Object.keys(manualOffsets).length;
  const selection = selectPanels(requestedSelection.ids, model.panels, requestedSelection.activeId);
  const drawers = useMemo(() => groupDrawerPanels(result.assemblies, model), [result.assemblies, model]);
  const positions = useMemo(() => reconcileDrawerPositions(drawers, drawerPositions), [drawers, drawerPositions]);
  const motionSelection = drawerSelection(drawers, selection.ids);
  const maximumMm = clampDemoTravel(numeric(travelInput));
  const parentDrawer = drawers.find(d => d.panels.some(p => p.component.id === selection.activeId));
  const errors = result.issues.filter(i => i.severity === "error");
  const assumptions = result.issues.filter(i => i.severity !== "error");
  const capture = useCallback((includeDrafts: boolean): ProjectContent => {
    if (!manufacturing.current) throw new Error("Project editor is not ready. Try again.");
    const { drafts, ...snapshot } = manufacturing.current.snapshot();
    return { identity, specification, manufacturing: snapshot, presentation: { workspace, selectedIds: selection.ids, activeId: selection.activeId }, recovery: includeDrafts && drafts.length ? { schemaVersion: 1, projectId: identity.id, engineeringRevision: result.specificationRevision, appliedFingerprint: manufacturingFingerprint(snapshot.properties), panels: drafts } : null };
  }, [identity, specification, workspace, selection.ids, selection.activeId, result.specificationRevision]);
  const changeKey = manufacturingFingerprint({ identity, inputs, sourceSpecification, editorSignature });
  function onSelect(ids: string[], activeId?: string) {
    const next = selectPanels(ids, model.panels, activeId);
    setRequestedSelection(next);
    // BOM/list selection reveals the actual part without moving any furniture geometry.
    setVisible(current => {
      const layers = { ...current };
      for (const p of model.panels) if (next.ids.includes(p.component.id)) layers[p.role] = true;
      return layers;
    });
  }
  function selectDrawer(id: string, selected: boolean) {
    const drawer = drawers.find(d => d.id === id);
    if (!drawer) return;
    const ids = drawer.panels.map(p => p.component.id);
    onSelect(selected ? [...selection.ids, ...ids] : selection.ids.filter(id => !ids.includes(id)));
  }
  function changeExplosion(value: number) {
    const amount = clampOpening(value);
    setExplosionAmount(amount);
    if (amount > 0) setExplosionBusy(true);
    else if (!rendererReady) setExplosionBusy(false);
  }
  const setInspectedOffset = useCallback((id: string, value: ManualOffset) => {
    setManualState(current => current.sourceRevision !== result.specificationRevision ? current : {
      sourceRevision: current.sourceRevision,
      offsets: setManualOffset(current.offsets, id, value, model.panels.map(p => p.component.id)),
    });
  }, [result.specificationRevision, model.panels]);
  function moveSelected(value: ManualOffset) {
    if (selection.ids.length !== 1) return;
    setInspectedOffset(selection.ids[0], value);
    setManualStatus(`XYZ offsets set for ${componentLabels[selection.ids[0]]} · visual inspection only.`);
  }
  function resetSelectedManual() {
    if (selection.ids.length !== 1) return;
    setManualState({ sourceRevision: result.specificationRevision, offsets: setManualOffset(manualOffsets, selection.ids[0], ZERO_MANUAL_OFFSET, occurrenceIds) });
    setManualStatus("Selected component reset · other manual offsets, explosion and drawers retained.");
  }
  function resetManualOffsets() {
    setManualState({ sourceRevision: result.specificationRevision, offsets: EMPTY_MANUAL_OFFSETS });
    setManualStatus("All manual offsets reset · camera and selection retained.");
  }
  function resetAssembly() { clearVisualState(); setManualStatus("Assembly reset · manual offsets, explosion and drawer openings cleared."); }
  function clearVisualState() {
    resetManualOffsets();
    setDrawerPositions({}); setExplosionAmount(0); setExplosionBusy(false);
  }
  function reset() {
    setSourceSpecification(createDemoChestSpecification()); setInputs(DEFAULT_INPUTS); setVisible(ALL_LAYERS);
    clearVisualState(); setExplosionMode("assembly"); setTravelInput(String(DEFAULT_DEMO_TRAVEL_MM));
    setRequestedSelection({ ids: ["chest/drawer-1/front"], activeId: "chest/drawer-1/front" }); setResetKey(k => k + 1);
  }
  const layerControls = <><fieldset><legend>Visible panels</legend>{(Object.keys(PANEL_STYLES) as PanelRole[]).map(role=><label key={role} className="workspace-layer-choice"><input type="checkbox" checked={visible[role]} onChange={e=>setVisible(current=>({...current,[role]:e.target.checked}))}/><span aria-hidden="true" className="workspace-layer-swatch" style={{backgroundColor:PANEL_STYLES[role].color}}/>{PANEL_STYLES[role].label}</label>)}</fieldset><p className="workspace-menu-note">Layer visibility changes the display only. Selecting a component reveals its layer.</p></>;
  return (
    <div data-mobile-context={mobileContext} data-workflow={unifiedTask === "manufacturing" ? "manufacturing" : "design"} data-tree-collapsed={treeCollapsed} data-inspector-collapsed={inspectorCollapsed} className={unified ? `unified-session unified-task-${unifiedTask}${modelExpanded?" unified-model-expanded":""}` : "mx-auto max-w-[1600px] px-4 pb-12 sm:px-8"}>
      <header hidden={unified || workspace === "manufacturing"} className={`${workspace === "manufacturing" ? "mb-2 mt-0" : "mb-6 mt-8"} flex flex-wrap items-start justify-between gap-3`}>
        <div><p hidden={workspace === "manufacturing"} className="text-sm tracking-wide text-blue-200">DRAFTELM / Furniture project</p><h1 className={`${workspace === "manufacturing" ? "mt-1 text-xl" : "mt-2 text-3xl"} font-semibold tracking-tight`}>Chest of drawers</h1><p hidden={workspace === "manufacturing"} className="mt-2 text-sm text-slate-400">One project · single drawer column · millimetres</p></div>
        <div className="max-w-md rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100"><strong>Preliminary design — not manufacturing-ready</strong><p hidden={workspace === "manufacturing"} className="mt-1 text-amber-100/75">Materials, hardware, fixings, loads and stability remain unverified.</p></div>
      </header>
      <ProjectFileControls professional={unified} onDirtyChange={setProjectFileDirty} compact={unified || workspace === "manufacturing"} identity={identity} onName={name => setIdentity(old => ({ ...old, name }))} capture={capture} changeKey={changeKey} pendingCount={pendingPanels} initialFile={initialFile} onReplace={onReplace} />
      <div className={`legacy-workspace-nav ${workspace === "manufacturing" ? "mb-3" : "mb-6"} rounded-2xl border border-white/10 bg-slate-900/70 p-2`}>
        <WorkspaceTabs id="furniture-workspace" label="Furniture workspaces" compact={workspace === "manufacturing"} value={workspace} onChange={changeWorkspace} items={[{ id: "design", label: "Design", hint: "Size, arrangement and inspection" }, { id: "manufacturing", label: "Manufacturing", hint: "Panel requirements, schedules and drawings" }]} />
        <p hidden={workspace === "manufacturing" && !pendingPanels} role="status" className="mt-2 px-1 text-xs text-slate-400">{pendingPanels ? `${pendingPanels} panel draft${pendingPanels === 1 ? "" : "s"} retained in this session. Apply in Manufacturing to update the project; Save project can include uncommitted draft recovery.` : "Design and Manufacturing share the same panels and engineering model. Save project downloads a complete applied snapshot."}</p>
      </div>
      {unified && <WorkspaceNavigation value={unifiedTask === "manufacturing" ? "manufacturing" : "design"} onChange={selectTask} onInspection={()=>manufacturing.current?.openInspection()} onDrawings={()=>selectTask("drawings")} onTool={tool=>manufacturing.current?.openTool(tool)} onOriginal={onOriginal} pendingCount={pendingPanels}/>}
      {errors.length > 0 && <section role="alert" className="mb-5 rounded-xl border border-red-400/30 bg-red-400/10 p-5"><h2 className="font-medium text-red-200">Parameters need attention</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-100">{errors.map((issue, i) => <li key={`${issue.code}-${i}`}>{issue.message}</li>)}</ul><p className="mt-3 text-sm text-red-100">Preview, BOM and export are withheld. Correct the Design inputs. Manufacturing drafts remain in this session.</p></section>}
      {unified && <div className="workspace-mobile-context" role="group" aria-label="Manufacturing mobile view"><button type="button" aria-pressed={mobileContext==="model"} onClick={()=>setMobileContext("model")}><WorkspaceIcon name="design"/>Model</button><button type="button" aria-pressed={mobileContext==="component"} onClick={()=>setMobileContext("component")}><WorkspaceIcon name="inspector"/>Component</button></div>}
      <div className="furniture-workspace-stage" id="unified-stage" role={unified ? "tabpanel" : undefined} aria-labelledby={unified ? `unified-task-tab-${unifiedTask === "manufacturing" ? "manufacturing" : "design"}` : undefined}>
      <div className="design-zone" role="tabpanel" id="furniture-workspace-panel-design" aria-labelledby="furniture-workspace-tab-design" hidden={!unified && workspace !== "design"}>
      <div className="design-heading mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-medium">Shape your cabinet</h2><p className="mt-1 text-sm text-slate-400">Set the carcass size, then inspect the assembly.</p></div><button type="button" className="rounded-lg bg-blue-600 px-4 py-2 text-sm" onClick={() => { changeWorkspace("manufacturing"); document.getElementById("furniture-workspace-tab-manufacturing")?.focus(); }}>Set up manufacturing</button></div>
      <div className="design-grid grid items-start gap-5 xl:grid-cols-[240px_minmax(0,1fr)_300px]">
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5" aria-label="Furniture parameters" id="workspace-parts-tree">
          <details className="workspace-dimensions" open><summary>Design dimensions & visibility</summary>
          <h2 className="construction-heading text-lg font-medium">{unified && <WorkspaceIcon name="design"/>}{unified ? "Construction" : "Dimensions"}</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-1">{FIELDS.map(field => (
            <label key={field.key} className="block text-sm" htmlFor={`furniture-${field.key}`}>
              {field.label} <span className="text-slate-400">({field.unit})</span>
              <input id={`furniture-${field.key}`} type="number" min="1" step="1" value={inputs[field.key]} aria-invalid={errors.length > 0} className="mt-2 w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-white outline-offset-2" onChange={event => { setInputs(current => ({ ...current, [field.key]: event.target.value })); clearVisualState(); }} />
            </label>
          ))}</div>
          <details className="construction-notes" open={!unified}><summary>Construction notes & reset</summary><p className="mt-4 text-xs leading-relaxed text-slate-400">Four drawers is the default. Other counts must pass engine validation with the current box height and hardware settings. Parts are never silently resized.</p>
          <p className="mt-3 text-xs text-slate-400">Depth is the carcass. The reference&apos;s closed fronts project another 18 mm. Changing design inputs may require manufacturing review.</p>
          <button type="button" onClick={() => setConfirmReset(true)} className="mt-5 w-full rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10">Reset design to reference</button>
          </details>
          {!unified && <details className="mt-5 text-sm"><summary className="cursor-pointer">Panel visibility</summary>{layerControls}</details>}
          </details>
          {unified && <UnifiedPartsTree source={result} activeId={selection.activeId} onSelect={onSelect} />}
        </section>
        <section id="workspace-live-model" className="overflow-hidden rounded-2xl border border-white/10 bg-[#101b2b]" aria-label="Interactive furniture model">
          <div className="model-command-bar flex items-center justify-between border-b border-white/10 px-4 py-3 text-sm"><span className="model-display-status" aria-live="polite">{model.error ? "Preview unavailable" : `${model.panels.length} physical panels${inspectionActive?" · Move Component active":""}${movedCount ? ` · Inspection: ${movedCount} displaced` : ""}${unified?" · "+(cameraMode==="automatic"?"Automatic fit":"Manual view"):""}`}</span><div className="model-toolbar-actions">
            {unified && <><button type="button" className="mobile-parts-launcher" onClick={()=>setPartsOpen(true)}><WorkspaceIcon name="parts"/>Parts</button><button type="button" className="workspace-pane-toggle" aria-label={treeCollapsed?"Show parts":"Hide parts tree"} aria-expanded={!treeCollapsed} onClick={()=>setTreeCollapsed(!treeCollapsed)}><WorkspaceIcon name="parts"/>Parts</button><button type="button" className="workspace-pane-toggle" aria-label={inspectorCollapsed?"Show inspector":"Hide inspector"} aria-expanded={!inspectorCollapsed} onClick={()=>setInspectorCollapsed(!inspectorCollapsed)}><WorkspaceIcon name="inspector"/>Inspector</button><WorkspaceMenu label="Layers" icon="layers" className="model-layers-menu">{layerControls}</WorkspaceMenu><button type="button" aria-expanded={toolsOpen} aria-controls="live-model-tools" onClick={()=>setToolsOpen(!toolsOpen)}><WorkspaceIcon name="tools"/>Model tools</button></>}
            {!unified&&<button type="button" aria-expanded={toolsOpen} aria-controls="live-model-tools" onClick={()=>setToolsOpen(!toolsOpen)}>Model tools</button>}{unified&&<button type="button" disabled={!!model.error} onClick={()=>setFitRequest(r=>({serial:r.serial+1,selectionOnly:false}))}><WorkspaceIcon name="fit"/>Fit model</button>}<button type="button" disabled={!!model.error} className="rounded border border-white/20 px-3 py-1 disabled:opacity-40" onClick={() => setResetKey(k => k + 1)}>{unified&&<WorkspaceIcon name="reset"/>}Reset view</button>
            {unified&&<button type="button" className="workspace-model-maximise" aria-pressed={modelExpanded} onClick={()=>setModelExpanded(!modelExpanded)}><WorkspaceIcon name={modelExpanded?"restore":"maximise"}/>{modelExpanded?"Restore layout":"Maximise model"}</button>}
          </div></div>
          <div className="h-[450px] touch-none sm:h-[570px]" aria-label="3D panel canvas">
            {model.error ? <div role="status" className="flex h-full items-center justify-center p-8 text-center text-amber-200">{model.error}</div> : <ViewerBoundary onFailure={() => rendererStatus(false)}><FurnitureCanvas inspectionContext={JSON.stringify([workspace,unifiedTask,drawingOpen,modelExpanded,visible,resetKey,fitRequest.serial,positions,maximumMm,explosionMode,explosionAmount])} onManualOffset={setInspectedOffset} onManualStatus={setManualStatus} manualOffsets={manualOffsets} inspectionActive={inspectionActive} inspectionId={selection.ids.length===1?selection.ids[0]:null} modelFirst={unified} fitRequest={fitRequest} onCameraModeChange={setCameraMode} key={result.specificationRevision} model={model} drawers={drawers} positions={positions} maximumMm={maximumMm} visible={visible} background={unified ? "#f0f3f6" : undefined} selectedIds={unified ? selection.ids : motionSelection.highlightedIds} onSelect={onSelect} resetKey={resetKey} explosionMode={explosionMode} explosionAmount={explosionAmount} explosionBusy={explosionBusy} onExplosionBusy={setExplosionBusy} onRendererReady={rendererStatus} /></ViewerBoundary>}
          {(movedCount>0||unified&&(explosionAmount>0||explosionBusy))&&<aside className="model-assembly-state" aria-label="Assembly display state"><span role="status">{movedCount>0?`Visual inspection · ${movedCount} displaced panel${movedCount===1?"":"s"}${explosionAmount>0?" · exploded":""}`:explosionAmount>0?`Exploded view · ${Math.round(explosionAmount*100)}%`:"Reassembling…"}</span>{(explosionAmount>0||movedCount>0)&&<button type="button" onClick={()=>{resetAssembly();requestAnimationFrame(()=>document.querySelector<HTMLElement>('#workspace-live-model [aria-controls="live-model-tools"]')?.focus({preventScroll:true}));}} title="Reset manual offsets, automatic explosion and drawer openings">Reset assembly</button>}</aside>}
          {<ModelToolsPanel onInspectionActive={setInspectionActive} movement={<ManualMovementControls key={`${result.specificationRevision}:${selection.ids.join("|")}`} panels={model.panels} labels={componentLabels} selectedIds={selection.ids} offset={selection.ids.length===1?manualOffsetFor(manualOffsets,selection.ids[0]):ZERO_MANUAL_OFFSET} movedCount={movedCount} status={manualStatus} onSelect={onSelect} onSet={moveSelected} onResetSelected={resetSelectedManual} onResetAll={resetManualOffsets}/>} explosion={<ExplosionControls compact mode={explosionMode} amount={explosionAmount} disabled={!!model.error} busy={explosionAmount > 0 || explosionBusy} onMode={setExplosionMode} onAmount={changeExplosion} onReset={() => changeExplosion(0)} />} drawers={<DrawerControls travelId="live-demo-drawer-travel" compact suspended={explosionAmount > 0 || explosionBusy} drawers={drawers} positions={positions} selectedIds={motionSelection.drawerIds} travelInput={travelInput} visible={visible} onSelect={selectDrawer} onOpening={(id, value) => setDrawerPositions(current => setDrawerOpening(drawers, current, id, value))} onTravel={setTravelInput} onReset={() => setDrawerPositions(resetDrawerPositions(drawers))} />} open={toolsOpen} onClose={()=>{setToolsOpen(false);document.querySelector<HTMLElement>('#workspace-live-model [aria-controls="live-model-tools"]')?.focus();}}>      {unified && <button type="button" disabled={!selection.ids.length} onClick={()=>setFitRequest(r=>({serial:r.serial+1,selectionOnly:true}))}>Fit selected panel</button>}

</ModelToolsPanel>}
          </div>
          <div className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-slate-400"><p>{inspectionActive ? "Move mode · drag a labelled axis · release to keep · Escape to cancel · touch: use numeric offsets." : "Drag to orbit · right-drag to pan · scroll to zoom · touch: one finger orbit, two fingers pan/zoom."}</p><p className="mt-1">World axes: X right · Y up · Z rearward. Drawers open along negative Z. Hardware allowances are listed in the BOM, not modelled as physical parts.</p></div>
        </section>
        <div className="legacy-component-inspector"><ComponentInspector model={model} result={result} specification={specification} selection={selection} highlightedCount={motionSelection.highlightedIds.length} parentDrawerName={parentDrawer?.name} onSelect={onSelect} /></div>
      </div>
      {!unified && <details id="workspace-model-tools" open={unified && toolsOpen || undefined} className="model-tools mt-5 rounded-2xl border border-white/10 p-4"><summary className="cursor-pointer text-sm font-medium">Inspect movement & exploded assembly</summary>
      <ExplosionControls mode={explosionMode} amount={explosionAmount} disabled={!!model.error} busy={explosionAmount > 0 || explosionBusy} onMode={setExplosionMode} onAmount={changeExplosion} onReset={() => changeExplosion(0)} />
      <DrawerControls suspended={explosionAmount > 0 || explosionBusy} drawers={drawers} positions={positions} selectedIds={motionSelection.drawerIds} travelInput={travelInput} visible={visible} onSelect={selectDrawer} onOpening={(id, value) => setDrawerPositions(current => setDrawerOpening(drawers, current, id, value))} onTravel={setTravelInput} onReset={() => setDrawerPositions(resetDrawerPositions(drawers))} />
      </details>}
 </div>

      <div className="manufacturing-zone" role="tabpanel" id="furniture-workspace-panel-manufacturing" aria-labelledby="furniture-workspace-tab-manufacturing" hidden={!unified && workspace !== "manufacturing"}>
        <PanelManufacturingEditor projectIdentity={identity} projectFileDirty={projectFileDirty} drawingOpen={drawingOpen} onCloseDrawing={()=>setDrawingOpen(false)} selectionEvent={requestedSelection} unified={unified} onAreaNavigate={onAreaNavigate} ref={manufacturing} initial={initialManufacturing} onSnapshotChange={reportSnapshot} result={result} activeId={selection.activeId} onSelect={onSelect} onPendingCount={reportPending} />
        <details className="legacy-engineering-bom mt-5 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer text-sm">Engineering components & nominal BOM</summary><FurnitureBOM result={result} selection={selection} onSelect={onSelect} /></details>
      </div>
      </div>
      <details className="engineering-assumptions mt-5 rounded-xl border border-white/10 p-4 text-sm"><summary className="cursor-pointer text-slate-300">Engineering assumptions & limitations ({assumptions.length})</summary><ul className="mt-3 list-disc space-y-2 pl-5 text-slate-400">{assumptions.map(issue => <li key={issue.code}>{issue.message}</li>)}</ul></details>
      {unified && <WorkspaceDialog open={partsOpen} title="Assembly & design" size="focused" onClose={()=>setPartsOpen(false)}><RetainedSurface open={partsOpen} selector="#workspace-parts-tree" /></WorkspaceDialog>}

      {confirmReset && <ConfirmProjectAction action={{ title: "Reset design to the reference?", description: "Restore 900 × 850 × 500 mm and four drawers, reset inspection tools and select the first front. Applied properties and pending drafts are retained; changed source bindings will require review. Locally saved data is unchanged.", run: reset }} onClose={() => setConfirmReset(false)} />}
    </div>
  );
}
