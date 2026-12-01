"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { generateDrawingDocument, getDrawingProfile, loadDrawingPreferences, saveDrawingPreferences } from "../../drawings";
import type { DrawingProfile } from "../../drawings";
import type { DrawingProjectSettings } from "../../project/projectFile";
import type { CSSProperties } from "react";
import DrawingViewport from "./DrawingViewport";
import SheetPreview from "./SheetPreview";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { configurationText } from "../presentation/engineeringText";
import { collectCatalogueReferences } from "../../manufacturing";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import DrawingSettings from "./DrawingSettings";
import DrawingReview from "./DrawingReview";
import { customiseDrawingPackage, drawingPurpose, packageExclusions, packageManufacturingInput, PACKAGE_CHOICES, selectDrawingPackage, usesPackageScope } from "../../drawings/outputPackages";
import type { PanelNavigationRequest } from "../../manufacturing/reviewIssues";
import { panelDrawingDestination } from "./panelDrawingDestination";

import type { ManufacturingDrawingInput } from "../../drawings/manufacturing";
import { DRAWING_AUDIENCES } from "../../drawings/audiences";
import type { DrawingAudience } from "../../drawings/audiences";
import WorkspaceTabs from "../furniture/WorkspaceTabs";
import CustomerDrawingWorkspace from "./CustomerDrawingWorkspace";
import "./drawing-audiences.css";
import { manufacturingWorkflowProfile } from "../../drawings/manufacturingOutput";
import ConfirmProjectAction from "../furniture/ConfirmProjectAction";
import type { ProjectAction } from "../furniture/ConfirmProjectAction";

export default function DrawingPanel({ projectIdentity, dialog = false, result, manufacturingInput, panelViews, onNavigate, requestedManufacturingDrawing, mode = "drawings", pendingCount = 0, settings, onSettingsChange }: { projectIdentity?: {id:string;name:string}; dialog?: boolean; settings: DrawingProjectSettings; onSettingsChange: (settings: DrawingProjectSettings) => void; mode?: "drawings" | "schedule"; pendingCount?: number; result: FurnitureResult; manufacturingInput?: ManufacturingDrawingInput; panelViews?: ManufacturingDrawingInput["panelViews"]; onNavigate: (request: PanelNavigationRequest) => void; requestedManufacturingDrawing?: { panelId: string; serial: number } }) {
  const [action, setAction] = useState<ProjectAction | null>(null);
  const [audience,setAudience]=useState<DrawingAudience>("manufacturing");
  const latestAudience=useRef<DrawingAudience>("manufacturing");
  const audienceExportVersion=useRef(0);
  const [audienceRequest,setAudienceRequest]=useState(requestedManufacturingDrawing?.serial);
  if(audienceRequest!==requestedManufacturingDrawing?.serial){setAudienceRequest(requestedManufacturingDrawing?.serial);if(requestedManufacturingDrawing)setAudience("manufacturing");}
  useEffect(()=>{if(latestAudience.current!==audience)audienceExportVersion.current++;latestAudience.current=audience;},[audience]);
  function chooseAudience(value:DrawingAudience){if(latestAudience.current!==value)audienceExportVersion.current++;latestAudience.current=value;setAudience(value);}
  const { profile, baseProfileId } = settings;
  const setProfile = (profile: DrawingProfile) => onSettingsChange({ ...settings, profile: customiseDrawingPackage(profile) });
  const settingsDisclosure = useRef<HTMLDetailsElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const purpose = drawingPurpose(profile);
  const packageInput = useMemo(() => packageManufacturingInput(profile, manufacturingInput, panelViews), [profile, manufacturingInput, panelViews]);
  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [selectedSheet, setSelectedSheet] = useState("GA-001");
  const [handledRequest, setHandledRequest] = useState<number | undefined>();
  const [navChoice,setNavChoice] = useState<boolean|null>(null),[navWidth,setNavWidth] = useState(260),[availableWidth,setAvailableWidth] = useState(1200);
  const surface=useRef<HTMLElement>(null),navDrag=useRef<{x:number;width:number}|null>(null);
  const navOpen=navChoice ?? availableWidth>=950;
  useEffect(()=>{const element=surface.current;if(!dialog||!element)return;const observer=new ResizeObserver(()=>{if(element.clientWidth)setAvailableWidth(element.clientWidth);});observer.observe(element);return()=>observer.disconnect();},[dialog]);
  const [settingsExpanded, setSettingsExpanded] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const generation = useMemo(() => generateDrawingDocument(result, profile, undefined, packageInput), [result, profile, packageInput]);
  const document = generation.document;
  const latestDocument = useRef(document);
  useEffect(() => { latestDocument.current = document; return () => { latestDocument.current = null; }; }, [document]);
  const requestedPanel = requestedManufacturingDrawing && requestedManufacturingDrawing.serial !== handledRequest ? requestedManufacturingDrawing.panelId : selectedSheet.startsWith("panel:") ? selectedSheet.slice(6) : undefined;
  const panelDestination = requestedPanel ? panelDrawingDestination(document, requestedPanel, result.specificationRevision) : null;
  const sheet = panelDestination ? panelDestination.kind === "unavailable" ? undefined : panelDestination.sheet : document?.sheets.find(s => s.id === selectedSheet) ?? document?.sheets[0];
  const annotationModel = sheet?.annotationModel ?? document?.drawingAnnotations;
  function selectProfile(id: string) {
    onSettingsChange({ ...settings, baseProfileId: id, profile: manufacturingInput ? manufacturingWorkflowProfile(getDrawingProfile(id)) : getDrawingProfile(id) }); setPreferencesMessage("Profile defaults applied. Preview updated.");
  }
  function savePreferences() {
    try {
      const saved = saveDrawingPreferences(window.localStorage, profile, baseProfileId);
      setPreferencesMessage(saved.message);
    } catch { setPreferencesMessage("Browser storage is unavailable. Current settings remain available."); }
  }
  function loadPreferences() {
    try {
      const saved = loadDrawingPreferences(window.localStorage);
      if (saved.profile && saved.baseProfileId) { onSettingsChange({ ...settings, profile: saved.profile, baseProfileId: saved.baseProfileId }); }
      setPreferencesMessage(saved.message);
    } catch { setPreferencesMessage("Browser storage is unavailable. Current settings are unchanged."); }
  }
  function showSheet(id: string) {
    setSelectedSheet(id); setHandledRequest(requestedManufacturingDrawing?.serial);
    requestAnimationFrame(() => { previewHeading.current?.focus(); previewHeading.current?.scrollIntoView({ block: "nearest" }); });
  }
  function choosePackage(value: "workshop" | "detailed" | "custom") {
    onSettingsChange({ ...settings, profile: selectDrawingPackage(profile, value) });
    if (value === "custom" && settingsDisclosure.current) { setNavChoice(true); settingsDisclosure.current.open = true; }
  }
  async function exportPDF() {
    if (!document || latestAudience.current !== "manufacturing") return;
    const captured = document;
    const capturedAudienceVersion=audienceExportVersion.current;
    setExporting(true); setExportError("");
    try {
      const { exportDrawingPDF } = await import("../../drawings/pdf");
      const bytes = await exportDrawingPDF(captured);
      if (latestDocument.current !== captured) throw new Error("Drawing inputs changed during export. Export the regenerated package.");
      if (latestAudience.current !== "manufacturing" || audienceExportVersion.current!==capturedAudienceVersion) throw new Error("Drawing inputs changed during export. Return to Manufacturing Drawings and export again.");
      const url = URL.createObjectURL(new Blob([Uint8Array.from(bytes)], { type: "application/pdf" }));
      const anchor = window.document.createElement("a");
      anchor.href = url; anchor.download = `DRAFTELM-${captured.profile.numbering.prefix}-${captured.profile.numbering.revision}.pdf`;
      window.document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setExportError(error instanceof Error && (error.message.startsWith("Drawing inputs changed") || error.message.startsWith("Manufacturing PDF requires")) ? error.message : "PDF export failed. The drawing preview is still available; please try again."); }
    finally { setExporting(false); }
  }
  const sourceTrace = document && sheet ? (<details className="drawing-trace mt-4 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer text-sm">Engineering checks & source traceability · {document.reconciliation.panelQuantity} panels · {document.componentDimensionCoverage.displayedDimensionIds.length} component measurements · {document.functionalDimensionCoverage.displayedRequestIds.length} core relationships</summary>
        <p role="status" className="mt-3 text-sm text-emerald-200">Internal BOM reconciled · {document.reconciliation.panelQuantity} panels · {document.cuttingList.length} nominal groups · all {document.reconciliation.componentCount} component IDs retained. Nominal geometry carries no manufacturing allowances.</p>
        <p className="mt-2 text-xs text-slate-300">GA primary: {document.gaPlan.policy.selectedPrimary ?? "hidden"} · {document.gaPlan.coverage.displayedDimensionIds.length}/4 nominal GA dimensions displayed. Dimensions use the current closed panel geometry; tolerances and manufacturing datums remain unspecified.</p>
        <p className="mt-2 text-xs text-slate-300">Component nominal dimensions: {document.componentDimensionCoverage.displayedDimensionIds.length}/{document.componentDimensionCoverage.requiredDimensionIds.length} occurrence measurements displayed through {document.componentDimensionPlan.groups.length} nominal geometry groups. Length and width use face edges; linked thickness is normal to the face.</p>
        <p className="mt-2 text-xs text-slate-300">Functional relationships: {document.functionalDimensionCoverage.displayedRequestIds.length}/{document.functionalDimensionCoverage.requiredRequestIds.length} core relationships displayed; {document.functionalDimensionCoverage.unplacedRequestIds.length} hidden or unplaced; {document.functionalDimensionCoverage.unsupportedRequestIds.length} unsupported; {document.functionalDimensionCoverage.deferredRequestIds.length} supporting relationships deferred by the display policy. Geometric references are not approved manufacturing datums.</p>
        {!document.functionalDimensionPlan.requests.length && document.functionalDimensionPlan.diagnostics.length > 0 && <p className="mt-2 text-xs text-amber-200">Functional relationship scope is unsupported for this source. See the reference diagnostics below.</p>}
        {document.functionalContextPresentation && <details className="mt-2 text-xs text-slate-300"><summary>Contextual functional coverage: {document.functionalContextPresentation.assignments.filter(a => a.state === "placed").length}/{document.functionalContextPresentation.assignments.length}</summary>
          {document.functionalContextPresentation.diagnostics.map((message, i) => <p key={i} className="mt-2 text-amber-200">{message}</p>)}
          <ul className="mt-2 space-y-1">{document.functionalContextPresentation.assignments.map(a => <li key={a.requestId}>{a.requestId}: {a.state} {a.sheetId ? `— ${a.sheetId} / ${a.viewId}` : a.reason}</li>)}</ul>
        </details>}
        {document.profile.contents.functionalPresentation !== "contextual" && document.profile.contents.functionalDimensions && <p className="mt-2 text-xs text-amber-200">Isolated-edge diagnostic presentation selected. Choose contextual assembly details for normal drawing presentation.</p>}
        <p className="mt-2 text-xs text-slate-300">Contextual sections: {document.sectionPresentation ? `A-A and detail B; ${document.sectionPresentation.placedBindingIds.length} repeated source measurements, ${document.sectionPresentation.deferredBindingIds.length} deferred.` : "Hidden or unsupported for this source."}</p>
        {[...document.contextualSectionPlan.diagnostics.map(d => d.message), ...(document.sectionPresentation?.diagnostics ?? [])].map((message, i) => <p key={`section-${i}`} className="mt-2 text-xs text-amber-200">{message}</p>)}
        <details className="mt-2 text-xs text-slate-300"><summary>Measured functional relationships and source intent</summary>
          {document.functionalDimensionCoverage.diagnostics.map((d, i) => <p key={`coverage-${i}`} className="mt-2 text-amber-200">{d.message} ({d.requestIds.length} relationships)</p>)}
          {document.functionalDimensionPlan.diagnostics.map((d, i) => <p key={`plan-${i}`} className="mt-2 text-amber-200">{d.message}</p>)}
          <ul className="mt-2 space-y-2">{document.functionalDimensionPlan.requests.map(request => {
            const dimension = document.functionalDimensionPlan.dimensions.find(d => d.id === request.dimensionId), intent = request.intent;
            return <li key={request.id}>{request.label}: {dimension ? `${Number(dimension.valueMm.toFixed(6))} mm measured` : `unsupported — ${request.reason}`}. {intent.status === "not-directly-specified" ? "Design intent not directly specified." : `Source ${intent.comparison} ${intent.valueMm} mm; ${intent.status === "violated" ? "does not match measured geometry" : "consistent with measured geometry"}. ${intent.nominalStatus === "unverified-nominal-assumption" ? "Unverified nominal assumption." : "Verification not assessed."}`} {!request.required && "Supporting display deferred."}<span className="block break-words text-slate-400">{request.componentIds.join(", ")}</span></li>;
          })}</ul>
        </details>
        {!!document.componentDimensionCoverage.diagnostics.length && <details className="mt-2 text-xs text-amber-200"><summary>Component dimension coverage: {document.componentDimensionCoverage.missingDimensionIds.length} occurrence measurements unplaced or hidden</summary><ul>{document.componentDimensionCoverage.diagnostics.map((diagnostic, i) => <li key={i}>{diagnostic.message} ({diagnostic.dimensionIds.length} occurrence measurements)</li>)}</ul></details>}
        {document.gaPlan.diagnostics.length > 0 && <details className="mt-2 text-xs text-amber-200"><summary className="cursor-pointer">GA plan coverage and view selection</summary><ul className="mt-1 space-y-1">{document.gaPlan.diagnostics.map((d, i) => <li key={i}>{d.message}</li>)}</ul></details>}
        {document.output.omittedSections.length > 0 && <p className="mt-2 text-xs text-amber-200">Configured output omits: {document.output.omittedSections.join(", ")}. Hidden information remains internally traceable and unverified.</p>}
        <p className="mt-2 text-xs text-amber-200">Hardware quantities are unverified demonstration allowances, excluded from approved purchasing totals. No approved hardware purchasing items.</p>
        {annotationModel!.diagnostics.length > 0 && <details className="mt-3 text-xs text-amber-200"><summary className="cursor-pointer">Assembly annotation placement: {annotationModel!.diagnostics.filter(d => d.itemKey).length} balloon requests unplaced</summary><ul className="mt-2 space-y-1">{annotationModel!.diagnostics.map((diagnostic, i) => {
          const item = annotationModel!.items.find(item => item.key === diagnostic.itemKey);
          return <li key={i}>{item ? `Item ${item.label} (${item.description}): ` : ""}{diagnostic.message}{diagnostic.componentIds.length > 0 && <span className="block break-words text-slate-400">{diagnostic.componentIds.join(", ")}</span>}</li>;
        })}</ul></details>}
        {!!sheet.assemblyDiagnostics?.length && <details className="mt-2 text-xs text-amber-200"><summary>Assembly visibility diagnostics: {sheet.assemblyDiagnostics.length}</summary><ul>{sheet.assemblyDiagnostics.map((d, i) => <li key={i}>{d.message}</li>)}</ul></details>}
        <details className="mt-2 text-xs text-slate-300"><summary>Drawing composition: {document.compositionReport.diagnostics.filter(d => d.sheetId === sheet.id).length} review diagnostics on this sheet</summary>
          <ul>{document.compositionReport.diagnostics.filter(d => d.sheetId === sheet.id).map((d, i) => <li key={i} className="mt-2 text-amber-200">{d.viewId}: {d.message}</li>)}</ul>
          <ul>{document.compositionReport.views.filter(v => v.sheetId === sheet.id).map(v => <li key={v.viewId}>{v.viewId}: {Math.round(v.utilisation * 100)}% projected envelope utilisation</li>)}</ul>
        </details>
        {sheet.assemblyScope && <p className="mt-2 break-words text-xs text-slate-400">Assembly occurrences: {sheet.assemblyScope.assemblyIds.join(", ")}. Scoped quantities exclude hardware allowances. Reused sheets compare existing panel layouts; manufacturing interchangeability remains unassessed.</p>}

        </details>) : null;
  return <section ref={surface} style={dialog?{"--drawing-nav-width":`${navOpen?navWidth:40}px`} as CSSProperties:undefined} data-navigation-open={navOpen} className={`mt-4 min-w-0 ${dialog?"drawing-professional-panel":""} drawing-audience-shell ${settingsExpanded ? "drawing-settings-expanded" : ""}`} aria-label="Engineering drawings">
    {mode === "drawings" && <nav className="drawing-audience-navigation" aria-label="Drawing audiences"><WorkspaceTabs<DrawingAudience> compact id="drawing-audience" label="Drawing audience" value={audience} onChange={chooseAudience} items={DRAWING_AUDIENCES}/></nav>}
    <CustomerDrawingWorkspace active={mode==="drawings"&&audience==="customer"} source={result} applied={manufacturingInput?.properties} project={projectIdentity} preferences={settings.customer} defaultCompany={profile.titleBlock.companyName??""} pendingCount={pendingCount} onChange={customer=>onSettingsChange({...settings,customer})} getAudienceVersion={()=>audienceExportVersion.current} canExport={()=>latestAudience.current==="customer"}/>
    <div role="tabpanel" id="manufacturing-area-panel-drawings" aria-labelledby="drawing-audience-tab-manufacturing" hidden={mode !== "drawings"||audience!=="manufacturing"}>
      <h3 className="drawing-studio-heading text-lg font-medium">Drawings &amp; Export</h3>
      <p className="drawing-studio-lead mt-1 text-sm text-amber-200">Draft / Preliminary — not for manufacture. Generating a PDF does not approve production or save your project.</p>
      <p className="drawing-studio-status mt-1 text-xs text-slate-400">Use Save project for a portable job file; its unsaved-change status appears in the project bar. BS 8888:2025 compliance remains unverified. Design geometry is preserved; applied manufacturing stages are calculated separately and remain unverified.</p>
      {pendingCount > 0 && <p role="status" className="drawing-studio-pending mt-2 text-sm text-amber-200">{pendingCount} panel draft(s) are pending. Preview and PDF contain applied project values only. No draft will be applied.</p>}
      <aside className={dialog?"drawing-navigation":"drawing-legacy-navigation"} aria-label={dialog?"Drawing package and sheet navigation":undefined}>
      {dialog&&<header className="drawing-navigation-header"><button type="button" aria-expanded={navOpen} aria-controls="drawing-navigation-body" aria-label={navOpen?"Hide drawing navigation":"Show drawing navigation"} onClick={()=>setNavChoice(!navOpen)}>{navOpen?"Package & sheets":"Pages"}</button></header>}
      <div id={dialog?"drawing-navigation-body":undefined} className="drawing-navigation-body" hidden={dialog&&!navOpen}>
      <div className="drawing-package-overview mt-4 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-white/15 p-3">
          <fieldset><legend className="text-sm font-medium">Documentation package</legend><div className="mt-3 space-y-2">{PACKAGE_CHOICES.map(choice => <label key={choice.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${purpose === choice.id ? "border-blue-300/60 bg-blue-300/10" : "border-white/15"}`}><input className="mt-1" type="radio" name="drawing-purpose" value={choice.id} checked={purpose === choice.id} onChange={() => choosePackage(choice.id)} /><span><strong className="text-sm">{choice.label}</strong><span className="mt-1 block text-xs text-slate-300">{choice.description}</span></span></label>)}</div></fieldset>
          <p className="mt-3 text-xs text-slate-400">{usesPackageScope(profile) ? "Version 1 package · property sheets cover all applied edited panels, independent of inspection, unless Custom explicitly selects one panel." : "Original / saved configuration retained. Custom preserves its existing selected-panel scope; changing the inspected panel can change property sheets."}</p>
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={!document || exporting} className="rounded-lg border border-blue-300/50 bg-blue-300/10 px-3 py-2 text-sm disabled:opacity-40" onClick={exportPDF}>{exporting ? "Generating…" : "Generate draft PDF"}</button><button type="button" className="rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={() => { if (settingsDisclosure.current) { setNavChoice(true); settingsDisclosure.current.open = true; settingsDisclosure.current.scrollIntoView({ block: "nearest" }); settingsDisclosure.current.querySelector("summary")?.focus(); } }}>Customise / Advanced</button></div>
        </div>
        <section aria-label="Package contents" className="min-w-0 rounded-xl border border-white/15 p-3 text-xs">
          <h4 className="text-sm font-medium">{PACKAGE_CHOICES.find(c => c.id === purpose)!.label} · {document ? `${document.sheets.length} sheets` : "contents withheld"}</h4>
          <p className="mt-2">{profile.sheet.format} landscape · {profile.sheet.projectionConvention} · drawing revision {profile.numbering.revision} · Preliminary</p>
          {document && <ol aria-label="Included sheets in order" className="mt-3 max-h-64 space-y-1 overflow-y-auto">{document.sheets.map(s => <li key={s.id} data-package-sheet={s.id}><button type="button" aria-current={sheet?.id === s.id ? "page" : undefined} className="w-full rounded px-2 py-2 text-left hover:bg-white/10 aria-[current=page]:bg-blue-300/15" onClick={() => showSheet(s.id)}>{s.metadata.number}. {s.metadata.subject}<span className="block text-slate-400">{s.metadata.drawingNumber} · {s.format} · {s.widthMm} × {s.heightMm} mm</span></button></li>)}</ol>}
          <details className="mt-3"><summary>Excluded / outside this package</summary><ul className="mt-2 list-inside list-disc space-y-1">{packageExclusions(profile, document).map((value, i) => <li key={i}>{value}</li>)}<li>Verified cutting allowances, finished-size calculations and approved purchasing/release documents are not implemented.</li></ul><p className="mt-2">Property sheets: {document?.sheets.filter(s => s.manufacturingComponentId).length ?? "unavailable"}. Counts include actual continuations. The screen Schedule remains available when printed schedules are excluded.</p></details>
          <details className="mt-3"><summary>Project source &amp; output scope</summary><dl className="source-summary"><dt>Project</dt><dd>{profile.titleBlock.projectName}</dd><dt>Drawing revision</dt><dd>{profile.numbering.revision}</dd><dt>Furniture</dt><dd>{configurationText(result.specificationRevision)}</dd><dt>Output package</dt><dd>{PACKAGE_CHOICES.find(c => c.id === purpose)!.label}</dd><dt>Source status</dt><dd>{document ? "Current generated document · applied values only" : "Output withheld; review current source and bindings"}</dd><dt>Catalogue evidence</dt><dd>{manufacturingInput ? collectCatalogueReferences(manufacturingInput.properties).length : 0} pinned definitions · supplied evidence is not manufacturing approval</dd></dl><p className="mt-2 text-amber-200">Preliminary: applied manufacturing stages remain unverified; production cutting and release are blocked.</p><details className="mt-3"><summary>Technical source details</summary><TechnicalReference label="Engineering revision" value={result.specificationRevision} /></details><p className="mt-2">Profile: {profile.id}. Export captures this complete generated document. Source, applied values, scope or preference changes regenerate it and cancel an obsolete in-flight export.</p><ul className="mt-2 space-y-1">{[...new Set(document?.sheets.flatMap(s => s.manufacturingComponentId ? [s.manufacturingComponentId] : []) ?? [])].map(id => <li key={id}>{panelLabel(result, id)}<details><summary>Physical occurrence</summary><span className="engineering-identifier">{id}</span></details></li>)}</ul></details>
        </section>
      </div>
      {!document && <p role="alert" className="mt-3 text-sm text-amber-200">{generation.issues.join(" ")}</p>}
      <details ref={settingsDisclosure} onToggle={e => { if (!e.currentTarget.open) setSettingsExpanded(false); }} className="drawing-settings mt-4 rounded-xl border border-white/10 p-3"><summary className="cursor-pointer text-sm">Drawing settings &amp; local preferences</summary>
        <button type="button" className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-sm" onClick={() => { if (settingsDisclosure.current) settingsDisclosure.current.open = false; }}>Return to package and contents</button>
        <p className="mt-2 text-xs text-slate-400">Customise retains existing values. Changing settings marks the package Custom; selecting a named package reapplies its versioned content choices. Original profile defaults remain available below.</p>
        <DrawingSettings expanded={settingsExpanded} onExpand={() => setSettingsExpanded(!settingsExpanded)} profile={profile} baseProfileId={baseProfileId} message={preferencesMessage} packageScope={usesPackageScope(profile)}
          onChange={p => { setProfile(p); setPreferencesMessage(""); }} onSelect={selectProfile}
          onReset={() => setAction({ title: "Reset drawing settings?", description: "Replace active output settings with the selected original profile defaults. Panel properties and locally saved preferences are unchanged.", run: () => selectProfile(baseProfileId) })} onSave={savePreferences} onLoad={() => setAction({ title: "Load drawing preferences?", description: "Replace active drawing settings with the preferences saved in this browser. Panel drafts and applied properties are unchanged.", run: loadPreferences })} />
      </details>
{dialog ? <details className="drawing-review-disclosure"><summary>Review issues & sheet links</summary>      <DrawingReview source={result} properties={manufacturingInput?.properties ?? null} document={document} onNavigate={onNavigate} onSheet={showSheet} /></details> :       <DrawingReview source={result} properties={manufacturingInput?.properties ?? null} document={document} onNavigate={onNavigate} onSheet={showSheet} />}

      {dialog&&sourceTrace}
      </div>
      {dialog&&navOpen&&<div role="separator" tabIndex={0} aria-label="Resize drawing navigation" aria-orientation="vertical" aria-valuemin={240} aria-valuemax={400} aria-valuenow={navWidth} className="drawing-navigation-resize" onKeyDown={e=>{const n=e.key==="ArrowRight"?navWidth+20:e.key==="ArrowLeft"?navWidth-20:e.key==="Home"?260:e.key==="End"?400:null;if(n!==null){e.preventDefault();setNavWidth(Math.max(240,Math.min(400,n)));}}} onPointerDown={e=>{e.preventDefault();navDrag.current={x:e.clientX,width:navWidth};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(navDrag.current)setNavWidth(Math.max(240,Math.min(400,navDrag.current.width+e.clientX-navDrag.current.x)));}} onPointerUp={e=>{navDrag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{navDrag.current=null;}}/>}
      </aside>
      {document && sheet ? <>

        <div className={dialog?"drawing-reader-heading":"drawing-legacy-navigation"}>        <h4 ref={previewHeading} tabIndex={-1} className="drawing-preview-heading mt-4 text-sm font-medium">Sheet preview · {sheet.metadata.number} of {document.sheets.length} · {sheet.metadata.subject}</h4>
        <label className="drawing-sheet-selector mt-3 block text-sm">Drawing sheet<select aria-label="Drawing sheet" className="ml-3 max-w-full rounded-lg border border-white/20 bg-slate-900 p-2" value={sheet.id} onChange={e => { setSelectedSheet(e.target.value); setHandledRequest(requestedManufacturingDrawing?.serial); }}>{document.sheets.map(s => <option key={s.id} value={s.id}>{s.metadata.number}/{s.metadata.total} · {dialog?"":s.id+" · "}{s.metadata.subject}</option>)}</select></label></div>
        <div className="drawing-sheet-canvas mt-4 overflow-auto rounded-lg bg-slate-200 p-2 sm:p-4">{panelDestination&&panelDestination.kind!=="unavailable"&&<p className="drawing-destination-banner" role="status" aria-label="Selected panel drawing destination" data-requested-panel={requestedPanel} data-destination-kind={panelDestination.kind} data-destination-sheet={sheet.id}>{panelLabel(result,requestedPanel!)} · {panelDestination.kind==="grouped"?"Grouped nominal part drawing, covering "+panelDestination.componentIds.length+" exact occurrences. Edge treatment and machining are not verified by this nominal outline.":"Individual panel drawing · applied values only."}</p>}{dialog?<DrawingViewport document={document} sheet={sheet}/>:<div className="min-w-[720px]"><SheetPreview document={document} sheet={sheet}/></div>}</div>
        <p className="drawing-print-notes mt-2 text-xs text-slate-400">Scroll the sheet horizontally on small screens. Drawings use parallel projections of source panels and explicit presentation translations. {document.gaPlan.visibility.isometricMode === "diagnostic-wireframe" ? "Diagnostic isometric wireframe includes hidden edges." : "Isometric hidden edges are removed against solid panels."} PDF: print at Actual size / 100%; browser scaling changes physical print scale.</p>
        {!dialog && sourceTrace}
      </> : <div className="drawing-destination-unavailable" role="status" aria-label="Panel drawing unavailable"><p>{panelDestination?.kind==="unavailable"?panelDestination.reason:generation.issues.join(" ")}</p>{requestedPanel&&<p className="mt-2">Requested panel: {panelLabel(result,requestedPanel)}. No general assembly has been selected in its place.</p>}{document&&<div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={()=>{setNavChoice(true);}}>Choose drawing package</button>{document.sheets.some(s=>s.id==="GA-001")&&<button type="button" onClick={()=>showSheet("GA-001")}>Open general assembly</button>}</div>}</div>}
      {dialog && <div className="drawing-dialog-actions"><span>{sheet?"Page "+sheet.metadata.number+" of "+document?.sheets.length:"Preview withheld"} · Preliminary</span><button type="button" disabled={!document||!sheet||document.sheets.indexOf(sheet)===0} onClick={()=>document&&sheet&&showSheet(document.sheets[document.sheets.indexOf(sheet)-1].id)}>Previous sheet</button><button type="button" disabled={!document||!sheet||document.sheets.indexOf(sheet)===document.sheets.length-1} onClick={()=>document&&sheet&&showSheet(document.sheets[document.sheets.indexOf(sheet)+1].id)}>Next sheet</button><button type="button" disabled={!document||!sheet||exporting} onClick={exportPDF}>{exporting?"Generating…":"Download draft PDF"}</button></div>}
      {exportError && <p role="alert" className="mt-3 text-sm text-red-200">{exportError}</p>}
    </div>
    {action && <ConfirmProjectAction action={action} onClose={() => setAction(null)} />}
  </section>;
}
