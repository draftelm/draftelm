"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { generateDrawingDocument, getDrawingProfile, loadDrawingPreferences, saveDrawingPreferences } from "../../drawings";
import type { DrawingProfile } from "../../drawings";
import type { DrawingProjectSettings } from "../../project/projectFile";
import SheetPreview from "./SheetPreview";
import DrawingSettings from "./DrawingSettings";

import type { ManufacturingDrawingInput } from "../../drawings/manufacturing";
import ManufacturingSchedule from "../furniture/ManufacturingSchedule";
import { manufacturingWorkflowProfile } from "../../drawings/manufacturingOutput";
import ConfirmProjectAction from "../furniture/ConfirmProjectAction";
import type { ProjectAction } from "../furniture/ConfirmProjectAction";

export default function DrawingPanel({ result, manufacturingInput, requestedManufacturingDrawing, onSelectManufacturingPanel, mode = "drawings", pendingCount = 0, settings, onSettingsChange }: { settings: DrawingProjectSettings; onSettingsChange: (settings: DrawingProjectSettings) => void; mode?: "drawings" | "schedule"; pendingCount?: number; result: FurnitureResult; manufacturingInput?: ManufacturingDrawingInput; requestedManufacturingDrawing?: { panelId: string; serial: number }; onSelectManufacturingPanel?: (id: string) => void }) {
  const [action, setAction] = useState<ProjectAction | null>(null);
  const { profile, baseProfileId } = settings;
  const setProfile = (profile: DrawingProfile) => onSettingsChange({ ...settings, profile });
  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [selectedSheet, setSelectedSheet] = useState("GA-001");
  const [handledRequest, setHandledRequest] = useState<number | undefined>();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const generation = useMemo(() => generateDrawingDocument(result, profile, undefined, manufacturingInput), [result, profile, manufacturingInput]);
  const document = generation.document;
  const latestDocument = useRef(document);
  useEffect(() => { latestDocument.current = document; return () => { latestDocument.current = null; }; }, [document]);
  const requestedPanel = requestedManufacturingDrawing && requestedManufacturingDrawing.serial !== handledRequest ? requestedManufacturingDrawing.panelId : selectedSheet.startsWith("panel:") ? selectedSheet.slice(6) : undefined;
  const sheet = (requestedPanel ? document?.sheets.find(s => s.manufacturingComponentId === requestedPanel && s.viewports.length) : document?.sheets.find(s => s.id === selectedSheet)) ?? document?.sheets[0];
  const annotationModel = sheet?.annotationModel ?? document?.drawingAnnotations;
  function selectProfile(id: string) {
    onSettingsChange({ baseProfileId: id, profile: manufacturingInput ? manufacturingWorkflowProfile(getDrawingProfile(id)) : getDrawingProfile(id) }); setPreferencesMessage("Profile defaults applied. Preview updated.");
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
      if (saved.profile && saved.baseProfileId) { onSettingsChange({ profile: saved.profile, baseProfileId: saved.baseProfileId }); }
      setPreferencesMessage(saved.message);
    } catch { setPreferencesMessage("Browser storage is unavailable. Current settings are unchanged."); }
  }
  async function exportPDF() {
    if (!document) return;
    const captured = document;
    setExporting(true); setExportError("");
    try {
      const { exportDrawingPDF } = await import("../../drawings/pdf");
      const bytes = await exportDrawingPDF(captured);
      if (latestDocument.current !== captured) throw new Error("Drawing inputs changed during export. Export the regenerated package.");
      const url = URL.createObjectURL(new Blob([Uint8Array.from(bytes)], { type: "application/pdf" }));
      const anchor = window.document.createElement("a");
      anchor.href = url; anchor.download = `DRAFTELM-${captured.profile.numbering.prefix}-${captured.profile.numbering.revision}.pdf`;
      window.document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setExportError(error instanceof Error && (error.message.startsWith("Drawing inputs changed") || error.message.startsWith("Manufacturing PDF requires")) ? error.message : "PDF export failed. The drawing preview is still available; please try again."); }
    finally { setExporting(false); }
  }
  return <section className="mt-4" aria-label="Engineering drawings">
    <div role="tabpanel" id="manufacturing-area-panel-schedule" aria-labelledby="manufacturing-area-tab-schedule" hidden={mode !== "schedule"}>
      <h3 className="text-lg font-medium">Panel manufacturing schedule</h3>
      <p className="mt-2 text-sm text-slate-400">Applied project values. Select a description to return to that physical panel&apos;s setup.</p>
      {document ? <>
        {document.manufacturing && <ManufacturingSchedule properties={document.manufacturing.properties} source={result} rows={document.manufacturing.rows} syntheticExample={document.manufacturing.syntheticExample} onSelect={id => { onSelectManufacturingPanel?.(id); setSelectedSheet(`panel:${id}`); setHandledRequest(requestedManufacturingDrawing?.serial); }} />}
      </> : <p role="status" className="mt-4 text-amber-200">{generation.issues.join(" ")}</p>}
    </div>
    <div role="tabpanel" id="manufacturing-area-panel-drawings" aria-labelledby="manufacturing-area-tab-drawings" hidden={mode !== "drawings"}>
      <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-medium">Drawings & PDF</h3><button type="button" disabled={!document || exporting} className="rounded-lg border border-white/20 px-3 py-2 text-sm disabled:opacity-40" onClick={exportPDF}>{exporting ? "Exporting…" : "Export preliminary vector PDF"}</button></div>
      <p className="mt-2 text-sm text-amber-200">Preliminary nominal drawings — not for manufacture. BS 8888:2025 requirements have not been individually verified against licensed standards.</p>
      {pendingCount > 0 && <p role="status" className="mt-2 text-sm text-amber-200">{pendingCount} panel draft(s) are pending. Preview and PDF contain applied project values only.</p>}
      <details className="mt-4 rounded-xl border border-white/10 p-3"><summary className="cursor-pointer text-sm">Drawing settings & local preferences</summary>
      <DrawingSettings profile={profile} baseProfileId={baseProfileId} message={preferencesMessage}
        onChange={p => { setProfile(p); setPreferencesMessage(""); }} onSelect={selectProfile}
        onReset={() => setAction({ title: "Reset drawing settings?", description: "Replace active output settings with the selected profile defaults. Panel properties and locally saved preferences are unchanged.", run: () => selectProfile(baseProfileId) })} onSave={savePreferences} onLoad={() => setAction({ title: "Load drawing preferences?", description: "Replace active drawing settings with the preferences saved in this browser. Panel drafts and applied properties are unchanged.", run: loadPreferences })} />
      </details>
      <p className="mt-3 text-xs text-slate-400">{profile.sheet.format} landscape · {profile.name} · {document?.sheets.length ?? 0} pages · {profile.sheet.projectionConvention}. Scales are shown per view.</p>
      {document && sheet ? <>

        <label className="mt-4 block text-sm">Drawing sheet<select aria-label="Drawing sheet" className="ml-3 max-w-full rounded-lg border border-white/20 bg-slate-900 p-2" value={sheet.id} onChange={e => { setSelectedSheet(e.target.value); setHandledRequest(requestedManufacturingDrawing?.serial); }}>{document.sheets.map(s => <option key={s.id} value={s.id}>{s.metadata.number}/{s.metadata.total} · {s.id} · {s.metadata.subject}</option>)}</select></label>
        <div className="mt-4 overflow-auto rounded-lg bg-slate-200 p-2 sm:p-4"><div className="min-w-[720px]"><SheetPreview document={document} sheet={sheet} /></div></div>
        <p className="mt-2 text-xs text-slate-400">Scroll the sheet horizontally on small screens. Drawings use parallel projections of source panels and explicit presentation translations. {document.gaPlan.visibility.isometricMode === "diagnostic-wireframe" ? "Diagnostic isometric wireframe includes hidden edges." : "Isometric hidden edges are removed against solid panels."} PDF: print at Actual size / 100%; browser scaling changes physical print scale.</p>
        <details className="mt-4 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer text-sm">Engineering checks & source traceability · {document.reconciliation.panelQuantity} panels · {document.componentDimensionCoverage.displayedDimensionIds.length} component measurements · {document.functionalDimensionCoverage.displayedRequestIds.length} core relationships</summary>
        <p role="status" className="mt-3 text-sm text-emerald-200">Internal BOM reconciled · {document.reconciliation.panelQuantity} panels · {document.cuttingList.length} distinct blanks · all {document.reconciliation.componentCount} component IDs retained. Nominal cutting sizes carry no manufacturing allowances.</p>
        <p className="mt-2 text-xs text-slate-300">GA primary: {document.gaPlan.policy.selectedPrimary ?? "hidden"} · {document.gaPlan.coverage.displayedDimensionIds.length}/4 nominal GA dimensions displayed. Dimensions use the current closed panel geometry; tolerances and manufacturing datums remain unspecified.</p>
        <p className="mt-2 text-xs text-slate-300">Component blank dimensions: {document.componentDimensionCoverage.displayedDimensionIds.length}/{document.componentDimensionCoverage.requiredDimensionIds.length} occurrence measurements displayed through {document.componentDimensionPlan.groups.length} nominal blank groups. Length and width use face edges; linked thickness is normal to the face.</p>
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

        </details>
      </> : <p role="status" className="mt-4 text-sm text-amber-200">{generation.issues.join(" ")}</p>}
      {exportError && <p role="alert" className="mt-3 text-sm text-red-200">{exportError}</p>}
    </div>
    {action && <ConfirmProjectAction action={action} onClose={() => setAction(null)} />}
  </section>;
}
