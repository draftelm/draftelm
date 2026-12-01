"use client";
import type { AppliedDimensionOccurrence } from "../../manufacturing/dimensions/applied";
import type { InspectorCategory } from "./InspectorCategories";
import ManufacturingWorkflowBar from "./ManufacturingWorkflowBar";
import { inspectorPanelName as panelDisplayName } from "./InspectorCategories";
import PhysicalReferences from "./PhysicalReferences";
import { groupReviewChanges } from "./proposalPresentation";
import { reviewText } from "../presentation/engineeringText";
import { TechnicalPayload } from "../presentation/TechnicalSourceDetails";
import { useEffect, useState, useRef } from "react";
import type { PanelDraftRecovery, GuidedRecovery } from "../../project/projectFile";
import type { PanelNavigationIntent } from "../../manufacturing/reviewIssues";
import { manufacturingFocusSelector, focusManufacturingControl } from "./focusManufacturingControl";
import type { FurnitureResult } from "../../furniture";
import { applyReviewedPanelPropertyEdit, createPanelTopology, emptyEdgeTreatment, manufacturingFingerprint, panelFaceView, panelPropertyDraft, parseEdgeTreatmentPresets, reviewPanelPropertyEdit } from "../../manufacturing";
import type { EdgeKey, EdgeTreatmentPreset, FaceKey, PanelEditReview, PanelManufacturingDocument, PanelManufacturingProperties, PanelPropertyDraft, PanelProposalField, PanelViewRotation } from "../../manufacturing";
import PanelFaceDiagram from "./PanelFaceDiagram";
import GuidedPanelSetup from "./GuidedPanelSetup";
import { reviewPanelFields, PANEL_PROPOSAL_FIELDS, proposalFieldLabel, mergePanelDraftFields } from "../../manufacturing";
import type { ManufacturingNavigationGroup, ManufacturingDiagnostic } from "../../manufacturing";
import CataloguePresetPicker from "./CataloguePresetPicker";
import { detachChangedCatalogueSelections, collectCatalogueReferences } from "../../manufacturing";
import type { ManufacturingCatalogue } from "../../manufacturing";

const inputClass = "mt-1 w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-sm";
const buttonClass = "rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-40";
const PRESETS_KEY = "draftelm.edging-presets.v1";
export default function PanelPropertyForm({ appliedOccurrence, advancedCategory=null,inspectorCategory="material",onInspectorCategory,onAdvanced,onSource,unified=false,projectFileDirty=true,record, source, document, syntheticExample, mode, onSave, catalogue, onCatalogueChange, onDrawingViewChange, displayView, onDraftStatus, onRequestApply, group, currentRevision, sourceCurrent, diagnostics, recovery, onRecovery, navigationIntent }: { appliedOccurrence?:AppliedDimensionOccurrence; advancedCategory?: InspectorCategory | null; inspectorCategory?: InspectorCategory; onInspectorCategory?: (category: InspectorCategory) => void; onAdvanced?: () => void; onSource?: () => void; unified?: boolean; projectFileDirty?: boolean; navigationIntent?: PanelNavigationIntent; recovery?: PanelDraftRecovery; onRecovery: (snapshot: PanelDraftRecovery, dirty: boolean) => void; diagnostics: ManufacturingDiagnostic[]; group: ManufacturingNavigationGroup; currentRevision: string; sourceCurrent: boolean; onDraftStatus: (id: string, dirty: boolean) => void; onRequestApply: (ids: string[], apply: () => void) => void; displayView: { face: FaceKey; rotation: PanelViewRotation }; catalogue: ManufacturingCatalogue; onCatalogueChange: (c: ManufacturingCatalogue) => void; onDrawingViewChange: (v: { face: FaceKey; rotation: PanelViewRotation }) => void; record: PanelManufacturingProperties; source: FurnitureResult; document: PanelManufacturingDocument; syntheticExample: boolean; mode: "basic" | "advanced"; onSave: (document: PanelManufacturingDocument, count: number, panelId: string) => void }) {
  const form = useRef<HTMLDivElement>(null), handledNavigation = useRef<number | undefined>(undefined);
  const [guidedPending, setGuidedPending] = useState(!!recovery?.guided.fields.length), [proposalEpoch, setProposalEpoch] = useState(0);
  const [appliedFeedback,setAppliedFeedback]=useState(false),[advancedReviewOpen,setAdvancedReviewOpen]=useState(false);
  const advancedReviewElement=useRef<HTMLElement>(null),reviewWasOpen=useRef(false);
  useEffect(()=>{
    if(!unified)return;
    if(advancedReviewOpen){reviewWasOpen.current=true;advancedReviewElement.current?.focus({preventScroll:true});}
    else if(reviewWasOpen.current){reviewWasOpen.current=false;const action=form.current?.querySelector<HTMLButtonElement>(':scope > [aria-label="Manufacturing edit actions"] button');(action&&!action.disabled?action:form.current)?.focus({preventScroll:true});}
  },[unified,advancedReviewOpen]);
  const [advancedDetails,setAdvancedDetails]=useState<ReturnType<typeof reviewPanelFields>|null>(null);
  const initial = panelPropertyDraft(record);
  const fingerprint = manufacturingFingerprint(record);
  const [savedFingerprint, setSavedFingerprint] = useState(fingerprint);
  const [draft, setDraft] = useState(recovery?.draft ?? initial), [history, setHistory] = useState<PanelPropertyDraft[]>([]);
  const { face, rotation } = displayView;
  const [selectedEdge, setSelectedEdge] = useState<EdgeKey>(recovery?.selectedEdge ?? "v-min");
  const [scope, setScope] = useState<string[]>(recovery?.advancedScope ?? [record.componentId]), [review, setReview] = useState<PanelEditReview | null>(null), [confirmed, setConfirmed] = useState(false), [error, setError] = useState("");
  const [presets, setPresets] = useState<EdgeTreatmentPreset[]>([]), [presetName, setPresetName] = useState(""), [presetScope, setPresetScope] = useState<"project" | "company">("project"), [presetMessage, setPresetMessage] = useState("");
  // Synchronize a newly applied/loaded record while retaining face, rotation and
  // loaded presets. Mode changes do not replace the record or the pending draft.
  if (savedFingerprint !== fingerprint) {
    setSavedFingerprint(fingerprint);setAppliedFeedback(true);setAdvancedReviewOpen(false); setProposalEpoch(n => n + 1); setDraft(initial); setHistory([]); setScope([record.componentId]); setReview(null); setConfirmed(false); setError("");
  }
  if (review && review.documentFingerprint !== manufacturingFingerprint(document)) { setReview(null); setConfirmed(false);setAdvancedReviewOpen(false); }
  const [guidedRecovery, setGuidedRecovery] = useState<GuidedRecovery>(recovery?.guided ?? { fields: [], scope: group.componentIds, question: "material" });
  const dirty = manufacturingFingerprint(draft) !== manufacturingFingerprint(initial) || guidedPending;
  useEffect(() => { onDraftStatus(record.componentId, dirty); }, [record.componentId, dirty, onDraftStatus]);
  useEffect(() => { onRecovery({ componentId: record.componentId, baseRecordFingerprint: fingerprint, draft, selectedEdge, advancedScope: scope, guided: guidedRecovery }, dirty); }, [record.componentId, fingerprint, draft, selectedEdge, scope, guidedRecovery, dirty, onRecovery]);
  useEffect(() => {
    if (!navigationIntent || handledNavigation.current === navigationIntent.serial || navigationIntent.componentId !== record.componentId || navigationIntent.engineeringRevision !== currentRevision || navigationIntent.appliedFingerprint !== manufacturingFingerprint(document) || navigationIntent.sourceEvidenceFingerprint !== manufacturingFingerprint(source.issues) || !sourceCurrent) return;
    let focusFrame = 0;
    const frame = requestAnimationFrame(() => {
      handledNavigation.current = navigationIntent.serial;
      if (navigationIntent.target.edge) setSelectedEdge(navigationIntent.target.edge);
      if (mode === "advanced" || navigationIntent.target.category === "general") focusFrame = requestAnimationFrame(() => focusManufacturingControl(form.current, manufacturingFocusSelector(navigationIntent.target, mode, face)));
    });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(focusFrame); };
  }, [navigationIntent, record.componentId, currentRevision, document, sourceCurrent, mode, face, source.issues]);
  const panel = source.components.find(p => p.kind === "panel" && p.id === record.componentId)!;
  if (panel.kind !== "panel") return null;
  const topology = createPanelTopology(panel, record.orientation), view = panelFaceView(topology, face, rotation);
  const selectedSide = Object.entries(view.sides).find(([, e]) => e.key === selectedEdge)![0];
  const edge = draft.edges[selectedEdge], advanced = mode === "advanced";
  const displayedEdge = (key: string) => Object.entries(view.sides).find(([,edge])=>edge.key===key)?.[0] ?? "physical";
  const fieldLabel = (field: PanelProposalField) => field.startsWith("edge:") ? `${displayedEdge(field.slice(5))} edge` : proposalFieldLabel(field);
  function update(next: PanelPropertyDraft, fromLibrary = false) { if (!fromLibrary) next = detachChangedCatalogueSelections(draft, next); setHistory(h => [...h.slice(-39), draft]); setDraft(next); setReview(null); setConfirmed(false); setError(""); }
  const showAdvanced = (category: InspectorCategory) => !unified || !advancedCategory || advancedCategory === category;
  const changeFace = (patch: Partial<PanelPropertyDraft["faces"]["a"]>) => update({ ...draft, faces: { ...draft.faces, [face]: { ...draft.faces[face], ...patch } } });
  const changeEdge = (patch: Partial<typeof edge>) => update({ ...draft, edges: { ...draft.edges, [selectedEdge]: { ...edge, ...patch } } });
  function save() {
    if(unified&&(!review||!confirmed||review.documentFingerprint!==manufacturingFingerprint(document)||review.draftFingerprint!==manufacturingFingerprint(draft))){setError("Review the current changes and confirm the exact scope before Apply.");return;}
    onRequestApply(scope, () => {
    try { const next = applyReviewedPanelPropertyEdit(document, source, scope, draft, review, confirmed, syntheticExample); if (scope.includes(record.componentId)) { setDraft(panelPropertyDraft(next.panels.find(p => p.componentId === record.componentId)!)); setHistory([]); } setReview(null); setConfirmed(false); setScope([record.componentId]);setAdvancedReviewOpen(false);setAppliedFeedback(true); onSave(next, scope.length, record.componentId); }
    catch (e) { setError(e instanceof Error ? e.message : "Properties could not be applied."); }
    });
  }
  function prepareReview() { if(unified&&review&&review.documentFingerprint===manufacturingFingerprint(document)&&review.draftFingerprint===manufacturingFingerprint(draft)){setAdvancedReviewOpen(true);return;}try {
    const nextReview=reviewPanelPropertyEdit(document,source,scope,draft);
    // Read-only field comparisons; the existing Advanced command remains Apply authority.
    if(unified)setAdvancedDetails(reviewPanelFields(document,source,{referenceId:record.componentId,componentIds:scope,fields:[...PANEL_PROPOSAL_FIELDS],draft},catalogue,syntheticExample));
    setReview(nextReview);setConfirmed(false);setError("");if(unified)setAdvancedReviewOpen(true);
  } catch(e){setError(e instanceof Error?e.message:"Review failed.");} }
  function savePreset() {
    try {
      if (syntheticExample) throw new Error("Exit the synthetic example before saving reusable presets.");
      if (!presetName.trim()) throw new Error("Name this reusable edging proposal.");
      // Merge saved proposals explicitly so saving a new preset cannot discard a prior session's collection.
      const stored = window.localStorage.getItem(PRESETS_KEY), previous = stored ? parseEdgeTreatmentPresets(stored) : presets;
      const id = `${presetScope}:${presetName.trim()}`, next = parseEdgeTreatmentPresets(JSON.stringify([...previous.filter(p => p.id !== id), { id, name: presetName.trim(), scope: presetScope, treatment: edge }]));
      window.localStorage.setItem(PRESETS_KEY, JSON.stringify(next)); setPresets(next); setPresetMessage("Preset saved locally as an unverified proposal. Project/company labels do not grant approval.");
    } catch (e) { setPresetMessage(e instanceof Error ? e.message : "Preset could not be saved."); }
  }
  return <div className="ui-form-surface" ref={form} tabIndex={-1} aria-label="Selected panel manufacturing review">
    {navigationIntent && <p role="status" className="mb-2 text-xs text-blue-200">Reviewing {navigationIntent.target.category}{navigationIntent.target.face ? ` on Face ${navigationIntent.target.face.toUpperCase()}` : ""}{navigationIntent.target.edge ? ` on displayed ${displayedEdge(navigationIntent.target.edge)} edge` : ""}. Applied specifications, drafts and target scope are retained.{navigationIntent.target.face && navigationIntent.target.face !== face ? ` Select Face ${navigationIntent.target.face.toUpperCase()} to inspect it; navigation does not flip the panel or invalidate a checked proposal.` : ""}</p>}
    <div hidden={mode !== "basic"}>
      <GuidedPanelSetup appliedOccurrence={appliedOccurrence} category={inspectorCategory} onCategory={onInspectorCategory} onAdvanced={onAdvanced} onSource={onSource} unified={unified} appliedFeedback={appliedFeedback} projectFileDirty={projectFileDirty} navigationIntent={mode === "basic" ? navigationIntent : undefined} initialRecovery={recovery?.guided} onRecovery={setGuidedRecovery} onCatalogueChange={onCatalogueChange} diagnostics={diagnostics} group={group} record={record} source={source} document={document} catalogue={catalogue} draft={draft} onStage={update} view={displayView} onView={onDrawingViewChange} selectedEdge={selectedEdge} onEdge={setSelectedEdge} onPending={setGuidedPending} epoch={proposalEpoch} currentRevision={currentRevision} sourceCurrent={sourceCurrent} syntheticExample={syntheticExample} onRequestApply={onRequestApply} onCommit={(next, fields, ids) => {
        const applied = next.panels.find(p => p.componentId === record.componentId)!;
        setSavedFingerprint(manufacturingFingerprint(applied));if(ids.includes(record.componentId))setAppliedFeedback(true);
        // Rebase only fields actually applied to the representative; retain other Advanced edits.
        if (ids.includes(record.componentId)) setDraft(mergePanelDraftFields(draft, panelPropertyDraft(applied), fields));
        setHistory([]); setReview(null); setConfirmed(false); setProposalEpoch(n => n + 1); onSave(next, ids.length, record.componentId);
      }} />
    </div>
    {unified&&advanced&&<p className="advanced-command-policy">Shared draft · {scope.length} exact target {scope.length===1?"occurrence":"occurrences"}. Advanced reviews all editable fields, including pending values from other categories. For an explicit field subset, return to the contextual inspector and use Scope & fields.</p>}
    {unified&&advanced&&<ManufacturingWorkflowBar reviewing={advancedReviewOpen} pending={dirty} applied={appliedFeedback} fileDirty={projectFileDirty} reason={!sourceCurrent?"Review changed source bindings first.":!scope.length?"Choose at least one physical occurrence.":!dirty?"Choose a manufacturing property to create a draft.":null} onReview={prepareReview}/>}
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" hidden={mode !== "advanced"||unified} className={`${buttonClass} bg-blue-600/40`} disabled={!scope.length || scope.length > 1 && !confirmed} onClick={save}>Apply to current project</button>
      <button type="button" className={buttonClass} disabled={!history.length} onClick={() => { setDraft(history[history.length - 1]); setHistory(h => h.slice(0, -1)); setReview(null); setConfirmed(false); }}>Undo draft change</button>
      <button type="button" className={buttonClass} disabled={!dirty} onClick={() => { update(initial, true); setProposalEpoch(n => n + 1); }}>Restore applied values</button>
      <p hidden={unified} role="status" className="text-sm text-blue-200">{dirty ? "Pending draft — not applied. Save project can include an uncommitted recovery copy." : "Applied project values — use Save project to download the complete project."}</p>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-200">{error}</p>}
    <div hidden={mode !== "advanced"||unified&&advancedReviewOpen}>
    <div className="mt-4 ui-split-grid gap-5 advanced-editor-groups" data-advanced-category={unified ? advancedCategory ?? "all" : "all"}>
      <div className="rounded-xl border border-white/10 p-4 advanced-orientation" hidden={unified && advancedCategory === "material"}>
        <div className="mb-3 flex flex-wrap gap-2"><button type="button" className={buttonClass} data-focus-face={face === "a" ? "b" : "a"} onClick={() => { const next = face === "a" ? "b" : "a"; onDrawingViewChange({ face: next, rotation }); }}>Flip to face {face === "a" ? "B" : "A"}</button><button type="button" className={buttonClass} onClick={() => { const next = ((rotation + 90) % 360) as PanelViewRotation; onDrawingViewChange({ face, rotation: next }); }}>Rotate diagram 90°</button></div>
        <PanelFaceDiagram topology={topology} face={face} rotation={rotation} draft={draft} selectedEdge={selectedEdge} onSelect={setSelectedEdge} />
        <p className="mt-3 text-sm">Viewing face <strong>{face.toUpperCase()}</strong> · {rotation}° diagram rotation</p>
        <p className="mt-2 text-xs text-slate-400">Choose an edge. Blue = selected; amber = treatment assigned; dashed = not specified; dotted = no treatment. Schematic, not a cutting template.</p>
        <p className="mt-2 text-xs text-slate-400">Top/bottom/left/right refer to this displayed face. Flipping shows the opposite face; rotation moves the labels. Your selected physical edge stays selected.</p>
        <PhysicalReferences topology={topology} face={face} rotation={rotation} requirement={draft.faces[face]} panelName={panelDisplayName(source,record.componentId)}/>
      </div>
      <div className="space-y-4">
        <div className="ui-form-grid gap-4">
          <label hidden={!showAdvanced("material")} className="text-sm">Material description<input aria-label="Panel material description" className={inputClass} maxLength={200} value={draft.materialDescription} placeholder="Not specified" onChange={e => update({ ...draft, materialDescription: e.target.value })} /><span className="mt-1 block text-xs text-slate-400">Engineering stock: {panel.materialId} (provisional for demo stock). Description refines this stock; replacing it requires an engineering change.</span></label>
          <label hidden={!showAdvanced("grain")} className="text-sm">Grain direction<select aria-label="Panel grain orientation" className={inputClass} value={draft.grain} onChange={e => update({ ...draft, grain: e.target.value as PanelPropertyDraft["grain"] })}><option value="">Not specified</option><option value="longitudinal">Along {view.localU.x ? "displayed width" : "displayed height"}</option><option value="transverse">Along {view.localV.x ? "displayed width" : "displayed height"}</option><option value="non-directional">Non-directional</option></select><span className="text-xs text-slate-400">Arrows follow the physical panel when you flip/rotate. No continuous grain matching is assumed.</span></label>
        </div>
        <section hidden={!showAdvanced("material")} aria-label="Advanced material properties" className="advanced-property-group"><h3>Board specification & references</h3>
          <label className="text-sm">Manufacturer material codes<textarea aria-label="Manufacturer material codes" rows={2} maxLength={1000} className={inputClass} value={draft.materialCodes} placeholder="manufacturer=code" onChange={e => update({ ...draft, materialCodes: e.target.value })} /><span className="text-xs text-slate-400">One manufacturer=code per line. Engineering stock identity and supplied grade are preserved.</span></label>
        <CataloguePresetPicker pins={collectCatalogueReferences(document)} advanced={advanced} catalogue={catalogue} onCatalogueChange={onCatalogueChange} target={{ kind: "material" }} record={record} thickness={panel.thickness} draft={draft} onStage={d => update(d, true)} syntheticExample={syntheticExample} />

        </section>
        <fieldset hidden={!showAdvanced("face")} className="rounded-xl border border-white/10 p-4 advanced-property-group"><legend className="px-1 font-medium">Face {face.toUpperCase()} · appearance requirements</legend>
          <label className="text-sm">Visible / decorative face<select aria-label={`Face ${face.toUpperCase()} role`} className={inputClass} value={draft.faces[face].role} onChange={e => changeFace({ role: e.target.value as PanelPropertyDraft["faces"]["a"]["role"] })}><option value="">Not specified</option><option value="decorative">Decorative; visible in use</option><option value="decorative-hidden">Decorative; visibility not required</option><option value="reverse">Reverse; visibility not required</option><option value="reverse-visible">Reverse; visible in use</option><option value="visible">Visible; no decorative/reverse role</option><option value="ordinary">No decorative/reverse/visibility requirement</option></select></label>
          <label className="mt-3 block text-sm">Good-face requirements<textarea aria-label={`Face ${face.toUpperCase()} good-face requirements`} rows={2} maxLength={500} className={inputClass} value={draft.faces[face].goodFace} placeholder="Not specified — enter your workshop requirement" onChange={e => changeFace({ goodFace: e.target.value })} /><span className="text-xs text-slate-400">Required appearance is separate from whether the 3D camera can see this face.</span></label>
        </fieldset>
        <fieldset hidden={!showAdvanced("finish")} className="rounded-xl border border-white/10 p-4 advanced-property-group"><legend className="px-1 font-medium">Face {face.toUpperCase()} · surface finish</legend>
          <label className="mt-3 block text-sm">Surface finish<select aria-label={`Face ${face.toUpperCase()} surface finish`} className={inputClass} value={draft.faces[face].finish} onChange={e => changeFace({ finish: e.target.value as PanelPropertyDraft["faces"]["a"]["finish"] })}><option value="">Not specified</option><option value="none">No applied finish — explicit proposal</option><option value="specified">Specify finish</option></select></label>
          {draft.faces[face].finish === "specified" && <label className="mt-3 block text-sm">Finish reference<input aria-label={`Face ${face.toUpperCase()} finish code`} className={inputClass} maxLength={80} value={draft.faces[face].finishId} onChange={e => changeFace({ finishId: e.target.value })} /></label>}
          {(["a","b"] as const).map(targetFace=><div key={targetFace} hidden={face !== targetFace}><CataloguePresetPicker pins={collectCatalogueReferences(document)} advanced={advanced} catalogue={catalogue} onCatalogueChange={onCatalogueChange} target={{ kind: "finish", face: targetFace }} record={record} thickness={panel.thickness} draft={draft} onStage={d => update(d, true)} syntheticExample={syntheticExample} /></div>)}
        </fieldset>
        <fieldset hidden={!showAdvanced("edge")} className="rounded-xl border border-blue-300/20 p-4 advanced-property-group"><legend className="px-1 font-medium">{selectedSide[0].toUpperCase() + selectedSide.slice(1)} edge · face {face.toUpperCase()}</legend>
          <div className="flex flex-wrap gap-2"><button type="button" className={buttonClass} onClick={() => changeEdge(edge.kind === "edge-band" ? {} : { ...emptyEdgeTreatment(), kind: "edge-band" })}>Add edge banding</button><span className="self-center text-xs text-slate-400">{view.sides[selectedSide as keyof typeof view.sides].lengthMm} mm physical edge</span></div>
          <label className="mt-3 block text-sm">Treatment state<select aria-label="Selected edge treatment state" className={inputClass} value={!edge.kind ? "unknown" : edge.kind === "none" ? "none" : "specified"} onChange={e => changeEdge({ kind: e.target.value === "unknown" ? "" : e.target.value === "none" ? "none" : edge.kind && edge.kind !== "none" ? edge.kind : "edge-band" })}><option value="unknown">Not specified</option><option value="none">No treatment</option><option value="specified">Specified treatment</option></select></label>
          {edge.kind && edge.kind !== "none" && <><label className="mt-3 block text-sm">Treatment type<select aria-label="Selected edge treatment type" className={inputClass} value={edge.kind} onChange={e => changeEdge({ kind: e.target.value as typeof edge.kind })}><option value="edge-band">Edge banding</option><option value="lipping">Lipping</option><option value="other">Other treatment</option></select></label><label className="mt-3 block text-sm">Treatment reference / code<input aria-label="Selected edge treatment reference" className={inputClass} maxLength={100} value={edge.specificationId} placeholder="Not specified — generic proposal" onChange={e => changeEdge({ specificationId: e.target.value })} /></label><p className="mt-2 text-xs text-amber-200">{!edge.specificationId || !edge.material || !edge.thickness || !edge.process ? "Incomplete specification. " : ""}Unverified proposal; no treatment allowance or manufacturer approval is inferred.</p></>}
          {advanced && <div className="mt-3 space-y-3">{edge.kind && edge.kind !== "none" && ([['thickness', 'Nominal thickness (mm)'], ['material', 'Treatment material ID'], ['appearance', 'Finished appearance'], ['process', 'Process reference']] as const).map(([field, label]) => <label key={field} className="block text-sm">{label}<input aria-label={`Selected edge ${label}`} className={inputClass} maxLength={100} value={edge[field]} placeholder="Not specified" onChange={e => changeEdge({ [field]: e.target.value })} /></label>)}</div>}
          {(["u-min","u-max","v-min","v-max"] as const).map(targetEdge=><div key={targetEdge} hidden={selectedEdge !== targetEdge}><CataloguePresetPicker pins={collectCatalogueReferences(document)} advanced={advanced} catalogue={catalogue} onCatalogueChange={onCatalogueChange} target={{ kind: "edge-treatment", edge: targetEdge }} record={record} thickness={panel.thickness} draft={draft} onStage={d => update(d, true)} syntheticExample={syntheticExample} /></div>)}
          <label className="mt-3 block text-sm">Reusable edging preset<select aria-label="Reusable edging preset" className={inputClass} value="" onChange={e => { const p = presets.find(p => p.id === e.target.value); if (p) changeEdge(structuredClone(p.treatment)); }}><option value="">Choose a project/company proposal</option>{presets.map(p => <option key={p.id} value={p.id}>{p.scope}: {p.name} · unverified</option>)}</select></label>
          <details className="mt-3 text-sm"><summary>Manage local edging presets</summary><p className="mt-2 text-xs text-slate-400">Reusable fields only. Company scope is a local label, not an approved company specification. Saving the same scope/name replaces that preset.</p><label className="mt-2 block">Preset name<input aria-label="Edging preset name" className={inputClass} maxLength={70} value={presetName} onChange={e => setPresetName(e.target.value)} /></label><label className="mt-2 block">Scope<select aria-label="Edging preset scope" className={inputClass} value={presetScope} onChange={e => setPresetScope(e.target.value as typeof presetScope)}><option value="project">Project</option><option value="company">Company</option></select></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" className={buttonClass} disabled={!edge.kind || syntheticExample} onClick={savePreset}>Save selected treatment preset</button><button type="button" className={buttonClass} onClick={() => { try { setPresets(parseEdgeTreatmentPresets(window.localStorage.getItem(PRESETS_KEY) ?? "[]")); setPresetMessage("Saved unverified presets loaded."); } catch { setPresetMessage("Saved edging presets are invalid or unavailable."); } }}>Load saved edging presets</button></div></details>
          {presetMessage && <p role="status" className="mt-2 text-xs text-blue-200">{presetMessage}</p>}

        </fieldset>
        <section hidden={!showAdvanced("grain")} className="advanced-property-group" aria-label="Advanced grain orientation">          {draft.grain && draft.grain !== "non-directional" && <label className="mt-3 block text-sm">Grain direction sense<select aria-label="Panel grain sense" className={inputClass} value={draft.grainSense} onChange={e => update({ ...draft, grainSense: e.target.value as PanelPropertyDraft["grainSense"] })}><option value="either">Either sense along this local axis</option><option value="positive">Positive local direction only</option><option value="negative">Negative local direction only</option></select></label>}</section>
        <details hidden={!showAdvanced("grain")} open={unified && advancedCategory === "grain" || undefined} className="rounded-xl border border-white/10 p-4 text-sm advanced-property-group"><summary>Explicit grain matching requirement</summary><p className="mt-2 text-xs text-amber-200">A shared direction does not establish continuity. Enter a group and registration for each occurrence individually; matching remains unverified.</p><label className="mt-3 block">Matching state<select aria-label="Grain matching state" className={inputClass} value={draft.matching?.mode ?? ""} onChange={e => update({ ...draft, matchingEdited: true, matching: { ...draft.matching!, mode: e.target.value as "" | "independent" | "specified" } })}><option value="">Not specified</option><option value="independent">Independent — no cross-panel matching</option><option value="specified">Explicit matching requirement</option></select></label>{draft.matching?.mode === "specified" && <div className="mt-3 ui-form-grid gap-3">{([['groupId', 'Matching group ID'], ['sequence', 'Matching order'], ['originU', 'Pattern registration U (mm)'], ['originV', 'Pattern registration V (mm)']] as const).map(([key, label]) => <label key={key}>{label}<input aria-label={label} className={inputClass} maxLength={100} value={draft.matching![key]} onChange={e => update({ ...draft, matchingEdited: true, matching: { ...draft.matching!, [key]: e.target.value } })} /></label>)}<label>Matching face<select aria-label="Matching face" className={inputClass} value={draft.matching.face} onChange={e => update({ ...draft, matchingEdited: true, matching: { ...draft.matching!, face: e.target.value as FaceKey } })}><option value="a">Face A</option><option value="b">Face B</option></select></label><label>Pattern registration turn<select aria-label="Matching registration rotation" className={inputClass} value={draft.matching.rotation} onChange={e => update({ ...draft, matchingEdited: true, matching: { ...draft.matching!, rotation: e.target.value as "0" } })}><option value="">Not specified</option>{[0, 90, 180, 270].map(n => <option key={n} value={String(n)}>{n} degrees</option>)}</select></label></div>}</details>
        {advanced && <fieldset hidden={!showAdvanced("details")} className="rounded-xl border border-white/10 p-4"><legend className="px-1 font-medium">Source evidence & additional requirements</legend><p>Additional requirements: {record.otherRequirements.status === "unassigned" ? "Not specified" : record.otherRequirements.value.length ? record.otherRequirements.value.map(r=>`${r.requirementId}: ${r.specification}`).join("; ") : "Explicitly no additional requirements supplied"}. These source-bound requirements remain read only.</p>


          <details className="mt-3 text-xs"><summary>Supplied grades, matching, process and verification details (read only)</summary><p className="mt-2">These engineering-bound fields are retained. This editor authors provisional proposals; it cannot grant verification or change engineering stock.</p><TechnicalPayload value={record} /></details>
        </fieldset>}
      </div>
    </div>
    <details className="mt-5 rounded-xl border border-white/10 p-4 advanced-scope"><summary className="cursor-pointer text-sm">Apply to several panels · {scope.length} selected</summary>
      <p className="mt-3 text-sm text-amber-200">Copy all editable values, including Not specified, to the checked IDs. Face A/B and physical local edges are copied by their stable references, not current screen names. Review orientations in Advanced first. Stock grade, matching and other requirements remain with each occurrence.</p>
      <div className="mt-3 ui-form-grid max-h-64 gap-2 overflow-auto">{document.panels.map(p => <label key={p.componentId} className="flex items-start gap-2 engineering-identifier text-xs"><input aria-label={`Apply properties to ${p.componentId}`} type="checkbox" checked={scope.includes(p.componentId)} onChange={e => { setScope(s => e.target.checked ? [...s, p.componentId] : s.filter(id => id !== p.componentId)); setReview(null); setConfirmed(false); }} />{p.componentId}</label>)}</div>
      <p className="mt-3 engineering-identifier text-xs">Scope: {scope.join(", ") || "No panels selected"}</p>
      {scope.length > 1 && <><button type="button" className={`${buttonClass} mt-3`} onClick={prepareReview}>Review bulk changes</button>{review && <div role="region" aria-label="Bulk property review" className="mt-3 rounded-lg border border-amber-300/30 p-3"><p className="text-sm">Review: {review.componentIds.length} physical occurrences. No variants are merged. Changing any value or selected ID cancels this confirmation.</p><ul className="mt-2 text-xs">{review.componentIds.map(id => <li key={id} className="mt-2 engineering-identifier">{id}</li>)}</ul><details className="mt-3 text-xs"><summary>Exact editable values to copy (including unknown fields)</summary><TechnicalPayload value={draft} /></details><label className="mt-3 flex items-start gap-2 text-sm"><input aria-label="Confirm exact manufacturing property scope" type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />I confirm these values for these {scope.length} physical panel IDs.</label></div>}</>}
    </details>
    <p className="mt-4 text-xs text-amber-200">The Apply action above uses the exact selected scope. Applied values remain provisional / unverified.</p>
    </div>
    {unified&&advanced&&advancedReviewOpen&&review&&<section ref={advancedReviewElement} tabIndex={-1} aria-label="Advanced manufacturing changes review" className="advanced-changes-review"><h3>Review changes</h3><p>Advanced applies all editable fields to the exact scope below, including unknown values. Source revision checked; no manufacturing approval.</p><p>Selected physical edge: {selectedSide} · {selectedEdge==="u-min"?"E1":selectedEdge==="u-max"?"E2":selectedEdge==="v-min"?"E3":"E4"}. Scope: {scope.map(id=>panelDisplayName(source,id)).join("; ")}</p>{advancedDetails?.issues.map((issue,i)=><p role="alert" key={i}>{panelDisplayName(source,issue.componentId)}: {issue.message}</p>)}<div className="ui-form-grid gap-3">{advancedDetails&&groupReviewChanges(advancedDetails).map((change,i)=><div key={i} className="review-field-comparison"><strong>{fieldLabel(change.field)} · {change.componentIds.length} panels</strong><p>Before: {reviewText(change.before)}</p><p>After: {reviewText(change.after)}</p></div>)}</div><label className="mt-4 flex items-center gap-2"><input type="checkbox" aria-label="Confirm reviewed Advanced changes" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>I confirm these values for these {scope.length} physical occurrences.</label><p role="status">{advancedDetails?.issues.some(i=>i.blocking)?"Resolve the conflicts above before Apply.":!confirmed?"Confirm this exact scope to enable Apply.":"Ready for an explicit Apply to project. Save project remains separate."}</p><div className="manufacturing-review-actions"><button type="button" className="manufacturing-apply-action" onClick={save} disabled={!confirmed||!!advancedDetails?.issues.some(i=>i.blocking)}>Apply to project</button><button type="button" onClick={()=>setAdvancedReviewOpen(false)}>Back to editing</button></div></section>}
  </div>;
}
