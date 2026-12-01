"use client";
import AppliedDimensions from "./AppliedDimensions";
import type { AppliedDimensionOccurrence } from "../../manufacturing/dimensions/applied";
import InspectorCategories from "./InspectorCategories";
import type { InspectorCategory } from "./InspectorCategories";
import WorkspaceDialog, { RetainedSurface } from "../presentation/WorkspaceDialog";
import { inspectorPanelName as panelDisplayName } from "./InspectorCategories";
import PhysicalReferences from "./PhysicalReferences";
import { faceRoleText as roleCaption } from "./physicalReferencePresentation";
import ManufacturingWorkflowBar from "./ManufacturingWorkflowBar";
import { distinctScopeChoices, samePhysicalScope } from "./scopeChoices";
import { TechnicalReference, TechnicalPayload } from "../presentation/TechnicalSourceDetails";
import { orientationText, reviewText } from "../presentation/engineeringText";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { PanelNavigationIntent } from "../../manufacturing/reviewIssues";
import { manufacturingFocusSelector, focusManufacturingControl } from "./focusManufacturingControl";
import type { GuidedRecovery } from "../../project/projectFile";
import type { FurnitureResult, PanelComponent } from "../../furniture";
import { assertGuidedRoleScope, applyReviewedPanelFields, catalogueReference, createPanelTopology, emptyEdgeTreatment, manufacturingFingerprint as fingerprint, panelFaceView, panelPropertyDraft, PANEL_PROPOSAL_FIELDS, proposalFieldLabel, reviewPanelFields, stageCataloguePreset } from "../../manufacturing";
import type { CatalogueEntry, CatalogueKind, CatalogueTarget, EdgeKey, FaceKey, ManufacturingCatalogue, ManufacturingNavigationGroup, PanelFieldReview, PanelManufacturingDocument, PanelManufacturingProperties, PanelPropertyDraft, PanelProposalField, PanelViewRotation, ManufacturingDiagnostic, CatalogueReference } from "../../manufacturing";
import PanelFaceDiagram from "./PanelFaceDiagram";
import ManufacturingProductChooser, { ProductDetails } from "./ManufacturingProductChooser";
import { groupReviewChanges, preservedPanelDifferences } from "./proposalPresentation";
import { collectCatalogueReferences } from "../../manufacturing";

const button = "rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-40";
const panelCount = (n: number) => `${n} ${n === 1 ? "panel" : "panels"}`;
const input = "mt-2 w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-sm";
type Question = "material" | "face" | "grain" | "edge" | "finish";
interface Props {
  appliedOccurrence?:AppliedDimensionOccurrence;
  category?: InspectorCategory; onCategory?: (category: InspectorCategory) => void; onAdvanced?: () => void; onSource?: () => void;
  unified?: boolean; appliedFeedback?: boolean; projectFileDirty?: boolean;
  navigationIntent?: PanelNavigationIntent;
  initialRecovery?: GuidedRecovery; onRecovery: (snapshot: GuidedRecovery) => void;
  diagnostics: ManufacturingDiagnostic[]; group: ManufacturingNavigationGroup; record: PanelManufacturingProperties; source: FurnitureResult; document: PanelManufacturingDocument; catalogue: ManufacturingCatalogue; onCatalogueChange: (c: ManufacturingCatalogue) => void;
  draft: PanelPropertyDraft; onStage: (draft: PanelPropertyDraft, library?: boolean) => void; view: { face: FaceKey; rotation: PanelViewRotation }; onView: (v: Props["view"]) => void;
  selectedEdge: EdgeKey; onEdge: (key: EdgeKey) => void; onPending: (pending: boolean) => void; epoch: number; currentRevision: string; sourceCurrent: boolean; syntheticExample: boolean;
  onCommit: (next: PanelManufacturingDocument, fields: PanelProposalField[], ids: string[]) => void; onRequestApply: (ids: string[], apply: () => void) => void;
}
export default function GuidedPanelSetup({ appliedOccurrence, category="material",onCategory,onAdvanced,onSource,unified=false,appliedFeedback=false,projectFileDirty=true,diagnostics, group, record, source, document, catalogue, onCatalogueChange, draft, onStage, view, onView, selectedEdge, onEdge, onPending, epoch, currentRevision, sourceCurrent, syntheticExample, onCommit, onRequestApply, initialRecovery, onRecovery, navigationIntent }: Props) {
  const propertyEditorId = useId();
  const propertyEditorSlot = <RetainedSurface open selector={`[id="${propertyEditorId}"]`} className="inspector-property-slot" />;
  const navigationRoot = useRef<HTMLElement>(null), handledNavigation = useRef<number | undefined>(undefined);
  const role = group.roles.find(r => r.componentIds.includes(record.componentId))!;
  const reviewElement = useRef<HTMLElement>(null);
  const [reviewOpen,setReviewOpen]=useState(false),reviewInstructionId=useId();
  const [rememberedQuestion, setRememberedQuestion] = useState<Question>(initialRecovery?.question ?? "material"), [fields, setFields] = useState<PanelProposalField[]>(initialRecovery?.fields ?? []), [scope, setScope] = useState(initialRecovery?.scope ?? role.componentIds);
  if (unified && category !== "size" && category !== "details" && rememberedQuestion !== category) setRememberedQuestion(category);
  const question: Question = unified && category !== "size" && category !== "details" ? category : rememberedQuestion;
  const setQuestion = useCallback((next: Question) => { setRememberedQuestion(next); onCategory?.(next); }, [onCategory]);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [review, setReview] = useState<PanelFieldReview | null>(null), [confirmed, setConfirmed] = useState(false), [error, setError] = useState("");
  // A clean regenerated source can remove occurrences without remounting this form.
  // Keep only surviving explicit targets; adding drawers never expands the proposal.
  if (scope.some(id => !document.panels.some(p => p.componentId === id))) { setScope(scope.filter(id => document.panels.some(p => p.componentId === id))); setReview(null); setConfirmed(false); }
  useEffect(() => { if (review && !unified) { reviewElement.current?.focus(); reviewElement.current?.scrollIntoView({ block: "start" }); } }, [review,unified]);
  const [seenEpoch, setSeenEpoch] = useState(epoch), [reviewContext, setReviewContext] = useState("");
  if (seenEpoch !== epoch) { setSeenEpoch(epoch); setFields([]); setReview(null); setConfirmed(false); }
  const context = fingerprint({ document, catalogue, draft, fields, scope, currentRevision, sourceCurrent, view, group: role.componentIds, syntheticExample });
  if (review && context !== reviewContext) { setReview(null); setConfirmed(false); }
  useEffect(() => { onPending(fields.length > 0); }, [fields.length, onPending]);
  useEffect(() => { onRecovery({ fields, scope, question }); }, [fields, scope, question, onRecovery]);
  useEffect(() => {
    if (!navigationIntent || handledNavigation.current === navigationIntent.serial || navigationIntent.componentId !== record.componentId || navigationIntent.engineeringRevision !== currentRevision || navigationIntent.appliedFingerprint !== fingerprint(document) || navigationIntent.sourceEvidenceFingerprint !== fingerprint(source.issues) || !sourceCurrent) return;
    const frame = requestAnimationFrame(() => {
      const task = navigationIntent.target.category;
      // Wait for the requested controls to commit, rather than assuming a second
      // animation frame follows React's render when the browser is busy.
      if (task !== "general" && (question !== task || unified && category !== task)) { setQuestion(task); return; }
      focusManufacturingControl(navigationRoot.current, manufacturingFocusSelector(navigationIntent.target, "basic", view.face));
      handledNavigation.current = navigationIntent.serial;
    });
    return () => cancelAnimationFrame(frame);
  }, [navigationIntent, record.componentId, currentRevision, document, sourceCurrent, view.face, source.issues, question, category, unified, setQuestion]);
  const panel = source.components.find((p): p is PanelComponent => p.kind === "panel" && p.id === record.componentId)!;
  if (panel.kind !== "panel") return null;
  const topology = createPanelTopology(panel, record.orientation), display = panelFaceView(topology, view.face, view.rotation);
  const side = Object.entries(display.sides).find(([, e]) => e.key === selectedEdge)![0];
  const face = draft.faces[view.face], edge = draft.edges[selectedEdge];
  const fieldForFace = `face:${view.face}:requirements` as PanelProposalField, fieldForFinish = `face:${view.face}:finish` as PanelProposalField, fieldForEdge = `edge:${selectedEdge}` as PanelProposalField;
  const label = (field: PanelProposalField) => field.startsWith("edge:") ? `${Object.entries(display.sides).find(([, e]) => e.key === field.slice(5))?.[0] ?? "Physical"} edge` : field === "material" ? "Board material" : field === "grain" ? "Grain direction" : proposalFieldLabel(field);
  const friendlyValue = (value: unknown) => {
    const p = value as { status?: string; value?: { direction?: string; sense?: string } } | null;
    if (p?.value?.direction === "longitudinal" || p?.value?.direction === "transverse") return `Along displayed ${(p.value.direction === "longitudinal" ? display.localU : display.localV).x ? "width" : "height"} / ${p.value.sense === "either" ? "either direction" : p.value.sense} (${p.status === "verified" ? "supplied verification, not approval" : p.status})`;
    return reviewText(value);
  };
  function stage(next: PanelPropertyDraft, field: PanelProposalField, library = false) { onStage(next, library); setFields(old => old.includes(field) ? old : [...old, field]); setReview(null); setConfirmed(false); setError(""); }
  function choosePreset(entry: CatalogueEntry, target: CatalogueTarget, field: PanelProposalField) {
    try { stage(stageCataloguePreset(draft, catalogueReference(catalogue.id, entry), target), field, true); }
    catch (e) { setError(e instanceof Error ? e.message : "Product unavailable."); }
  }
  function product(kind: CatalogueKind, target: CatalogueTarget, field: PanelProposalField) {
    const pinned = target.kind === "material" ? draft.library?.material : target.kind === "finish" ? draft.library?.faces[target.face] : draft.library?.edges[target.edge];
    return <ManufacturingProductChooser kind={kind} catalogue={catalogue} pinned={pinned} stockId={panel.materialId} thickness={panel.thickness} pins={collectCatalogueReferences(document)} synthetic={syntheticExample} onCatalogue={onCatalogueChange} onChoose={entry => choosePreset(entry, target, field)} />;
  }
  const questions: { id: Question; title: string; state: string }[] = [
    { id: "face", title: `Which appearance is required on face ${view.face.toUpperCase()}?`, state: face.role ? `${roleCaption(face.role)}${face.goodFace ? " · criterion supplied" : " · good-face criterion not specified"}` : "Not specified" },
    { id: "grain", title: "Does the panel need a grain direction?", state: draft.grain ? draft.grain === "non-directional" ? "Non-directional" : `Along displayed ${(draft.grain === "longitudinal" ? display.localU : display.localV).x ? "width" : "height"}` : "Not specified" },
    { id: "edge", title: `What belongs on the ${side} edge?`, state: edge.kind === "none" ? "No treatment — explicit proposal" : edge.kind ? `${edge.kind} · ${edge.specificationId || "code not specified"}` : "Not specified" },
    { id: "finish", title: `How is face ${view.face.toUpperCase()} finished?`, state: face.finish === "none" ? "No finish — explicit proposal" : face.finishId || "Not specified" },
  ];
  function actionSummary(kind: Question | "material") {
    const matches = diagnostics.filter(d => d.componentId && role.componentIds.includes(d.componentId) && (kind === "material" ? d.path?.startsWith("material") || d.path?.startsWith("stockOrientation") : kind === "grain" ? d.path?.startsWith("grain") : kind === "edge" ? d.path?.startsWith("edges/") : kind === "finish" ? d.path?.startsWith("faces/") && d.path.includes("/finish") : d.path?.startsWith("faces/") && d.path.includes("/requirements")));
    return `Applied role: ${new Set(matches.filter(d => d.code === "unresolved-property").map(d => d.componentId)).size} panels with missing information; ${new Set(matches.filter(d => d.code === "provisional-property").map(d => d.componentId)).size} with provisional values.`;
  }
  const proposal = { referenceId: record.componentId, componentIds: scope, fields, draft };
  function prepare() { if(unified&&review&&reviewContext===context){setReviewOpen(true);return;}try { assertGuidedRoleScope(source, record.componentId, scope); setReview(reviewPanelFields(document, source, proposal, catalogue, syntheticExample)); setReviewContext(context); setConfirmed(false); setError("");if(unified)setReviewOpen(true); } catch (e) { setError(e instanceof Error ? e.message : "Review unavailable."); } }
  function apply() { onRequestApply(scope, () => { try { assertGuidedRoleScope(source, record.componentId, scope); const next = applyReviewedPanelFields(document, source, proposal, catalogue, review, confirmed, syntheticExample); onCommit(next, fields, scope);setReviewOpen(false); setFields([]); setReview(null); setConfirmed(false); } catch (e) { setError(e instanceof Error ? e.message : "Proposal was not applied."); } }); }
  const summaries = review ? groupReviewChanges(review) : [];
  const preservedDifferences = review ? preservedPanelDifferences(document, review) : [];
  const pendingDraft = fields.length > 0 || fingerprint(draft) !== fingerprint(panelPropertyDraft(record));
  let scopeIssue: string|null=null;
  try { assertGuidedRoleScope(source,record.componentId,scope); } catch(e) { scopeIssue=e instanceof Error?e.message:"Choose targets within the current role."; }
  const scopeButtons = (<div className="inspector-scope-choices">{distinctScopeChoices([{label: `Selected ${group.id === "drawer-fronts" ? "front" : "panel"} only`,componentIds:[record.componentId]},{label: `All ${role.componentIds.length} ${role.scopeLabel}`,componentIds:role.componentIds}]).map(choice=><button key={choice.label} type="button" className={button} aria-pressed={samePhysicalScope(scope,choice.componentIds)} onClick={()=>{setScope([...choice.componentIds]);setReview(null);}}>{choice.label}</button>)}</div>);
  const scopeControls = <>
        <section aria-label="Proposal scope" className="mt-3 border-t border-white/10 pt-3"><h4 className="text-sm font-medium">Apply scope · {panelCount(scope.length)}</h4>{!unified && scopeButtons}
        <details open={unified || undefined} className="mt-3 text-xs"><summary>Choose occurrences · {scope.length} selected</summary><div className="mt-2 max-h-40 space-y-2 overflow-y-auto">{[...new Set([...role.componentIds, ...scope])].map(id => <label key={id} className="flex gap-2"><input data-scope-occurrence={id} aria-label={`Propose to ${unified?panelDisplayName(source,id):id}`} type="checkbox" checked={scope.includes(id)} onChange={e => { setScope(old => e.target.checked ? [...old, id] : old.filter(x => x !== id)); setReview(null); }} />{panelDisplayName(source, id)}</label>)}</div></details>
        </section>
        {scope.some(id => !role.componentIds.includes(id)) && <p role="alert" className="my-2 text-xs text-amber-100">Recovered scope crosses the selected role. All {scope.length} targets are retained in Choose occurrences. Narrow to this role or a selected panel before Basic review; no values have been applied.</p>}
  </>;
  const reviewContent = review ? (<section ref={reviewElement} tabIndex={-1} aria-label="Guided proposal review" className="mt-4 rounded-xl border border-blue-300/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h4 className="text-lg font-medium">Review before applying · {panelCount(review.componentIds.length)}</h4><span className="text-xs text-blue-100">Current source revision checked · provisional values</span></div>
      <p className="mt-2 text-sm">{fields.some(f=>f.startsWith("edge:"))?`Selected physical edge: ${side} · ${selectedEdge === "u-min"?"E1":selectedEdge === "u-max"?"E2":selectedEdge === "v-min"?"E3":"E4"}. `:""}Exact scope: {review.componentIds.map(id=>panelDisplayName(source,id)).join("; ")}</p>
      <p className="mt-2 text-xs">Selected fields: {new Set(summaries.map(s => s.field)).size} · Panels with changes: {review.rows.filter(r => r.changes.some(c => c.differs)).length}. {summaries.length > fields.length ? "Different existing specifications: inspect the separate comparisons below before replacing them." : "Identical comparisons are shown once; every occurrence remains distinct."}</p>
      {review.issues.map((issue, i) => <p role="alert" key={i} className="mt-2 text-sm text-red-200">{panelDisplayName(source, issue.componentId)}: {issue.message}</p>)}
      <div className="mt-3 ui-form-grid gap-2">{summaries.map((change, i) => <div key={i} className="rounded-lg border border-white/10 p-3 text-xs"><strong>{label(change.field)} · {panelCount(change.componentIds.length)}</strong><p className="mt-2 break-words">Before: {friendlyValue(change.before)}</p><p className="mt-1 break-words text-blue-100">After: {friendlyValue(change.after)}{!change.differs ? " (unchanged)" : ""}</p></div>)}</div>
      <p className="mt-3 text-xs">Preserved: {PANEL_PROPOSAL_FIELDS.filter(f => !fields.includes(f)).map(label).join(", ") || "no other editable fields"}; unselected occurrences, original identities, geometry/BOM, matching and other requirements.</p>
      {preservedDifferences.length > 0 && <p className="mt-2 text-xs text-amber-100">Existing individual specifications preserved: {preservedDifferences.map(d => label(d.field)).join(", ")}. See occurrence details for their unchanged values.</p>}
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Reviewed catalogue information">{reviewCatalogueReferences(review).map(ref => <details key={ref.fingerprint} className="min-w-0 rounded-lg border border-white/15 p-2 text-xs"><summary>{ref.entry.name} · v{ref.entry.version} · {ref.entry.specification.status === "verified" ? "Supplied verification, not approval" : ref.entry.specification.status}</summary><ProductDetails entry={ref.entry} /><p className="mt-2 whitespace-pre-line">{catalogueFacts(ref)}</p></details>)}</div>
      <details className="mt-3 text-xs"><summary>Expand occurrence details · {review.componentIds.length} physical panels</summary><details><summary>Technical source details</summary><TechnicalReference label="Engineering revision" value={review.sourceRevision} /></details>{preservedDifferences.map(d => <details key={d.field} className="mt-2"><summary>Preserved differences: {label(d.field)}</summary>{d.members.map(member => <p key={member.componentId} className="mt-2">{panelDisplayName(source, member.componentId)}: {reviewText(member.value)}</p>)}</details>)}<p className="mt-2 engineering-identifier">Complete physical scope: {review.componentIds.join(", ")}</p>{review.rows.map(row => <details key={row.componentId} className="mt-2 rounded-lg border border-white/10 p-3"><summary>{panelDisplayName(source, row.componentId)} · {row.changes.filter(c => c.differs).length} changed fields</summary><p className="mt-2 engineering-identifier">{row.componentId}</p>{row.changes.map(change => <div key={change.field} className="mt-2"><strong>{label(change.field)}</strong><p className="engineering-identifier">Physical field: {change.field}</p><p>Before: {reviewText(change.before)}</p><p>After: {reviewText(change.after)}</p></div>)}<details className="mt-2"><summary>Complete before/after, unknowns and pinned evidence</summary><TechnicalPayload value={row} /></details></details>)}</details>
      <label className="mt-4 flex items-start gap-2 text-sm"><input aria-label="Confirm guided proposal scope and fields" type="checkbox" checked={confirmed} disabled={review.issues.some(i => i.blocking)} onChange={e => setConfirmed(e.target.checked)} />I confirm these fields and {review.componentIds.length} target {review.componentIds.length === 1 ? "panel" : "panels"}, including replacements and unresolved information.</label>
      <p id={reviewInstructionId} className="mt-3 text-sm" role="status">{review.issues.some(i=>i.blocking)?"Apply is blocked by the conflicts listed above.":!confirmed?"Confirm the exact fields and occurrences to enable Apply.":"Ready for an explicit Apply. Values remain provisional."}</p>
      {!unified&&<button type="button" className={`${button} mt-3 bg-blue-600/40`} disabled={!confirmed || review.issues.some(i => i.blocking)} onClick={apply}>Apply reviewed proposal</button>}<p className="mt-2 text-xs text-amber-100">Not specified stays unknown; explicit none is a decision. Apply updates this project only. Manufacturing approval remains unavailable.</p>
    </section>) : null;
  const propertyEditor = (<div className="rounded-xl border border-white/10 p-4">
          <div hidden={question !== "material"} tabIndex={-1} data-manufacturing-task="material"><h4 className="mb-3 font-medium">Choose the board product</h4>{product("material", { kind: "material" }, "material")}<details open={unified || undefined} className="mt-3 text-xs"><summary>Use a provisional description instead</summary><label className="mt-2 block">Material description<input className={input} aria-label="Provisional material description" value={draft.materialDescription} maxLength={200} onChange={e => stage({ ...draft, materialDescription: e.target.value }, "material")} /></label><p className="mt-2">No grade, grain or approval is inferred.</p></details><p className="mt-3 text-xs text-slate-400">Nominal board: {panel.thickness} mm. Source stock is fixed; product selection does not resize panels.</p></div>
          <div hidden={question !== "edge"} tabIndex={-1} data-manufacturing-task="edge"><h4 className="mb-3 font-medium">What belongs on the {side} edge?</h4>{(["u-min", "u-max", "v-min", "v-max"] as const).map(key => <div key={key} hidden={key !== selectedEdge}>{product("edge-treatment", { kind: "edge-treatment", edge: key }, `edge:${key}`)}</div>)}<div className="mt-3 flex flex-wrap gap-2"><button type="button" className={button} onClick={() => stage({ ...draft, edges: { ...draft.edges, [selectedEdge]: { ...emptyEdgeTreatment(), kind: "none" } } }, fieldForEdge)}>No treatment</button><button type="button" className={button} onClick={() => stage({ ...draft, edges: { ...draft.edges, [selectedEdge]: emptyEdgeTreatment() } }, fieldForEdge)}>Not specified</button><button type="button" className={button} onClick={() => stage({ ...draft, edges: { ...draft.edges, [selectedEdge]: { ...emptyEdgeTreatment(), kind: "edge-band" } } }, fieldForEdge)}>Propose generic banding</button></div><p className="mt-3 text-xs text-slate-400">{edge.kind === "none" ? "Explicitly no treatment." : edge.kind ? `${edge.kind}: ${edge.specificationId || "Code not specified"} · ${edge.thickness ? edge.thickness + " mm" : "Thickness not specified"}` : "Not specified; never assumed untreated."} No banding allowance or compatibility is calculated.</p><details className="mt-3 text-xs"><summary>More details about this edge</summary>{(["kind", "specificationId", "thickness", "material", "appearance", "process"] as const).map(k => <label key={k} className="mt-2 block">{({ kind: "Treatment type", specificationId: "Specification reference", thickness: "Nominal thickness (mm)", material: "Treatment material reference", appearance: "Appearance", process: "Process reference" })[k]}{k === "kind" ? <select className={input} value={edge.kind} onChange={e => stage({ ...draft, edges: { ...draft.edges, [selectedEdge]: { ...edge, kind: e.target.value as typeof edge.kind } } }, fieldForEdge)}><option value="">Not specified</option><option value="none">No treatment</option><option value="edge-band">Edge banding</option><option value="lipping">Lipping</option><option value="other">Other</option></select> : <input className={input} value={edge[k]} onChange={e => stage({ ...draft, edges: { ...draft.edges, [selectedEdge]: { ...edge, [k]: e.target.value } } }, fieldForEdge)} />}</label>)}<p className="mt-2">Manual changes detach this edge&apos;s catalogue pin. Values remain provisional.</p></details></div>
          <div hidden={!["face", "grain", "finish"].includes(question)}><div hidden={unified} className="mb-3 flex flex-wrap gap-2">{questions.filter(q => q.id !== "edge").map(q => <button type="button" key={q.id} className={button} aria-pressed={question === q.id} onClick={() => setQuestion(q.id)}>{q.id === "face" ? "Good face" : q.id === "grain" ? "Grain" : "Finish"}</button>)}</div>
          {question === "grain" && <><div tabIndex={-1} data-manufacturing-task="grain" className="ui-form-grid gap-2">{(["longitudinal", "transverse", "non-directional", ""] as const).map(g => <button type="button" className={button} key={g} aria-pressed={draft.grain === g} onClick={() => stage({ ...draft, grain: g }, "grain")}>{g === "" ? "Not specified" : g === "non-directional" ? "Non-directional" : `${(g === "longitudinal" ? display.localU : display.localV).x ? "↔" : "↕"} Along displayed ${(g === "longitudinal" ? display.localU : display.localV).x ? "width" : "height"}`}</button>)}</div><p className="mt-3 text-xs text-slate-400">The arrow follows the actual panel. Shared direction does not mean continuous grain matching. Existing direction sense is preserved; Advanced can edit it.</p></>}
          {question === "face" && <><div tabIndex={-1} data-manufacturing-task="face" className="ui-form-grid gap-2">{([["decorative", "Decorative, visible in use"], ["reverse", "Reverse, visibility not required"], ["ordinary", "No appearance/visibility role"], ["", "Not specified"]] as const).map(([role, text]) => <button type="button" key={role} className={button} aria-pressed={face.role === role} onClick={() => stage({ ...draft, faces: { ...draft.faces, [view.face]: { ...face, role, ...(role === "" ? { goodFace: "" } : {}) } } }, fieldForFace)}>{text}</button>)}</div><details className="mt-3 text-xs"><summary>More details about face {view.face.toUpperCase()}</summary><label className="mt-2 block">Precise appearance / visibility role<select aria-label="Detailed face appearance role" className={input} value={face.role} onChange={e => stage({ ...draft, faces: { ...draft.faces, [view.face]: { ...face, role: e.target.value as typeof face.role, ...(e.target.value === "" ? { goodFace: "" } : {}) } } }, fieldForFace)}>{(["", "decorative", "decorative-hidden", "reverse", "reverse-visible", "visible", "ordinary"] as const).map(role => <option key={role} value={role}>{roleCaption(role)}</option>)}</select></label><p className="mt-2">Physical face {view.face.toUpperCase()}. Exact IDs are available in Technical references. Opposite-face values remain unchanged. Supplied evidence remains available in Advanced.</p></details>{face.role && <label className="mt-4 block text-sm">Required face quality<input aria-label="Guided good-face requirement" className={input} maxLength={500} value={face.goodFace} placeholder="Not specified — your acceptance requirement" onChange={e => stage({ ...draft, faces: { ...draft.faces, [view.face]: { ...face, goodFace: e.target.value } } }, fieldForFace)} /></label>}<p className="mt-3 text-xs text-slate-400">A good face is a stated requirement, not the face visible to the camera. Opposite-face specifications stay independent.</p></>}

          <div hidden={question !== "finish"} tabIndex={-1} data-manufacturing-task="finish">{(["a", "b"] as const).map(key => <div hidden={key !== view.face} key={key}>{product("finish", { kind: "finish", face: key }, `face:${key}:finish`)}</div>)}<div className="mt-3 flex flex-wrap gap-2">{([["none", "No applied finish"], ["", "Not specified"], ["specified", "Use own finish reference"]] as const).map(([finish, text]) => <button type="button" className={button} key={finish} onClick={() => stage({ ...draft, faces: { ...draft.faces, [view.face]: { ...face, finish, finishId: finish === "specified" ? face.finishId : "" } } }, fieldForFinish)}>{text}</button>)}</div>{face.finish === "specified" && <label className="mt-3 block text-sm">Finish reference<input className={input} aria-label="Guided finish reference" maxLength={80} value={face.finishId} onChange={e => stage({ ...draft, faces: { ...draft.faces, [view.face]: { ...face, finishId: e.target.value } } }, fieldForFinish)} /></label>}</div>
          </div>
        </div>);
  const fieldControls = (<section aria-label="Fields to apply" className="rounded-xl border border-white/10 p-4"><h4 className="text-sm font-medium">Review your proposal · {panelCount(scope.length)}</h4><div className="mt-3 flex flex-wrap gap-3">{PANEL_PROPOSAL_FIELDS.filter(f => fields.includes(f) || fingerprint(mergeDraftForCompare(f)) !== fingerprint(panelPropertyDraft(record))).map(f => <label className="flex items-center gap-2 text-xs" key={f}><input type="checkbox" aria-label={`Include ${label(f)}`} checked={fields.includes(f)} onChange={e => { setFields(old => e.target.checked ? [...old, f] : old.filter(x => x !== f)); setReview(null); }} />{label(f)}</label>)}</div>{!fields.length && <p className="mt-2 text-xs text-slate-400">No fields selected. Choose a product or a visual requirement; skipping never clears values.</p>}{!unified&&<button type="button" className={`${button} mt-3 bg-blue-600/40`} disabled={!fields.length || !scope.length || !sourceCurrent} onClick={prepare}>Review proposal for {panelCount(scope.length)}</button>}<p className="mt-2 text-xs text-slate-400">Drawings and schedules use applied values. Save project downloads applied values, with optional uncommitted draft recovery.</p></section>);
  return <section className="ui-form-surface mt-3" ref={navigationRoot} aria-label="Guided manufacturing proposal">
    <div hidden><div id={propertyEditorId} className="inspector-property-editor">{propertyEditor}</div></div>
    {unified ? <div className="contextual-component-inspector">

      <InspectorCategories value={category} onChange={onCategory!} summary={<header className="inspector-component-summary"><div><h3>{panelDisplayName(source,record.componentId).replace(" (bottom to top)", "").replace("Separate drawer front", "Drawer front")}</h3><p>{display.widthMm} × {display.heightMm} × {panel.thickness} mm nominal panel</p></div><span className="inspector-draft-badge">{pendingDraft ? "Pending draft" : "Applied values"}</span></header>}>
        <div hidden={category !== "size"} className="inspector-size" aria-label="Component sizes">
          <details><summary>Nominal design geometry</summary><dl className="inspector-facts"><dt>Physical model · X × Y × Z</dt><dd>{panel.dimensions.x} × {panel.dimensions.y} × {panel.dimensions.z} mm</dd><dt>Physical panel · U × V × thickness</dt><dd>{topology.frame.size.u} × {topology.frame.size.v} × {panel.thickness} mm</dd></dl></details>
          <AppliedDimensions occurrence={sourceCurrent?appliedOccurrence:undefined}/>
          <p>Panel sizes follow the parametric construction. Change whole-unit width, height, depth and drawer count in Design → Parts → Construction. No independent panel resizing is supported.</p><p>Calculated stages use applied process rules and remain unverified. Production approval requires trusted evidence.</p>
        </div>
        <section hidden={!["edge","grain","face","finish"].includes(category)} aria-label="Physical panel orientation" className="inspector-physical-panel">
          <div className="inspector-face-controls">{(["a", "b"] as const).map(f => <button type="button" key={f} data-focus-face={f} aria-pressed={view.face === f} onClick={() => onView({ ...view, face: f })}>Face {f.toUpperCase()}</button>)}<button type="button" aria-label="Rotate visual panel 90 degrees" onClick={() => onView({ ...view, rotation: ((view.rotation + 90) % 360) as PanelViewRotation })}>↻ 90°</button><span>{view.rotation}° · {roleCaption(face.role)}</span></div>
          <PanelFaceDiagram large topology={topology} face={view.face} rotation={view.rotation} draft={draft} selectedEdge={selectedEdge} onSelect={key => { onEdge(key); setQuestion("edge"); }} />
          <p>Face {view.face.toUpperCase()} · {display.widthMm} × {display.heightMm} mm · schematic, not a cutting template</p>
          <label hidden={category !== "edge"}>Physical edge<select aria-label="Visual edge selection" className={input} value={selectedEdge} onChange={e => onEdge(e.target.value as EdgeKey)}>{Object.entries(display.sides).map(([name,e]) => <option key={e.key} value={e.key}>{name[0].toUpperCase()+name.slice(1)} · {e.lengthMm} mm · {draft.edges[e.key].kind === "none" ? "No treatment" : draft.edges[e.key].specificationId || (draft.edges[e.key].kind ? "Incomplete treatment" : "Not specified")}</option>)}</select></label>
        </section>
        <div hidden={category === "size" || category === "details"}>{propertyEditorSlot}</div>
        <section hidden={category !== "details"} aria-label="Component technical details">
          <h4>Physical identity & source</h4><p>Exact physical references and signed orientation are available in the traceability dialog. Opening it changes no specification or review consent.</p>
          <PhysicalReferences summary="inline" topology={topology} face={view.face} rotation={view.rotation} requirement={face} panelName={panelDisplayName(source,record.componentId)}/>
          <button type="button" className="mt-3" onClick={onSource}>Source & revision details</button><h4 className="mt-4">Applied role information · {role.label}</h4>{(["material","edge","face","grain","finish"] as const).map(k=><button type="button" className="inspector-diagnostic-link" key={k} onClick={()=>setQuestion(k)}>{k === "face" ? "Faces" : k}: {actionSummary(k)}</button>)}
          <p>Counts may overlap and describe applied information, not pending proposals. No manufacturing approval is established.</p><p>Additional requirements, exceptions, stock orientation, manufacturer codes and exact catalogue evidence remain in Advanced. Matching is not verified; manufacturing approval is unavailable.</p>
        </section>
        <button type="button" className="inspector-advanced-link" onClick={onAdvanced}>Advanced editor · {category === "size" ? "Material" : category === "edge" ? "Edging" : category === "face" ? "Faces" : category[0].toUpperCase()+category.slice(1)} details</button>
      </InspectorCategories>
      <div className="inspector-proposal-actions">{scopeButtons}<button type="button" aria-haspopup="dialog" onClick={()=>setScopeOpen(true)}>Scope & fields · {panelCount(scope.length)} · {fields.length} fields</button>
      <ManufacturingWorkflowBar reviewed={!!review && reviewContext === context} pending={pendingDraft} applied={appliedFeedback} fileDirty={projectFileDirty} reason={!sourceCurrent?"The source or applied specification changed. Review source bindings before reviewing this draft.":!scope.length?"Choose at least one physical occurrence.":scopeIssue?scopeIssue:!fields.length?pendingDraft?"Choose the fields to include in Scope & fields, or review the remaining draft in Advanced.":"Choose a property to create a draft.":null} onReview={prepare}/></div>
      <WorkspaceDialog open={scopeOpen} title="Proposal scope & fields" size="focused" description="Only checked fields and these exact occurrences will enter Review. Scope never expands when you change categories or components." onClose={()=>setScopeOpen(false)}>{scopeControls}{fieldControls}</WorkspaceDialog>
    </div> : <>
    <div className="ui-split-grid items-start gap-4">
      <section tabIndex={-1} aria-label="Visual panel and apply scope" className="min-w-0 rounded-xl border border-white/10 bg-slate-950/30 p-4 lg:sticky lg:top-3">
        <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0 flex-1"><h4 className="text-base font-medium">{panel.name}</h4><p className="mt-1 text-xs text-slate-400">{role.label} · {role.quantity} {role.quantity === 1 ? "occurrence" : "occurrences"} · {scope.length} targets</p></div><span className="rounded bg-blue-300/10 px-2 py-1 text-xs text-blue-100">{pendingDraft ? "Proposal · not applied" : "Applied project values"}</span></div>
        <div className="my-3 flex flex-wrap gap-2">{(["a", "b"] as const).map(f => <button type="button" key={f} data-focus-face={f} className={button} aria-pressed={view.face === f} onClick={() => onView({ ...view, face: f })}>Face {f.toUpperCase()}</button>)}<button type="button" className={button} aria-label="Rotate visual panel 90 degrees" onClick={() => onView({ ...view, rotation: ((view.rotation + 90) % 360) as PanelViewRotation })}>↻ 90°</button></div>
        {group.id === "drawer-fronts" && scopeControls}
        <PanelFaceDiagram large topology={topology} face={view.face} rotation={view.rotation} draft={draft} selectedEdge={selectedEdge} onSelect={key => { onEdge(key); setQuestion("edge"); }} />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><strong>Face {view.face.toUpperCase()} · {view.rotation}°</strong><span>{roleCaption(face.role)}</span><span>· {display.widthMm} × {display.heightMm} mm face · {panel.thickness} mm thick</span></div>
        {group.id !== "drawer-fronts" && scopeControls}
        <p className="mt-2 text-xs text-slate-400">Click an edge or choose below. Flipping and rotation keep the same physical edges. Grain: {questions.find(q => q.id === "grain")!.state}.</p>
        <label className="mt-3 block text-xs">Selected physical edge<select aria-label="Visual edge selection" className={input} value={selectedEdge} onChange={e => { onEdge(e.target.value as EdgeKey); setQuestion("edge"); }}>{Object.entries(display.sides).map(([name, e]) => <option key={e.key} value={e.key}>{name[0].toUpperCase() + name.slice(1)} · {e.lengthMm} mm · {draft.edges[e.key].kind === "none" ? "No treatment" : draft.edges[e.key].specificationId || (draft.edges[e.key].kind ? "Incomplete treatment" : "Not specified")}</option>)}</select></label>

        <PhysicalReferences summary topology={topology} face={view.face} rotation={view.rotation} requirement={face} panelName={panelDisplayName(source,record.componentId)}/>
      </section>
      <section aria-label="Contextual manufacturing decisions" className="ui-form-surface min-w-0 space-y-3"><button type="button" className="guided-physical-navigation" onClick={()=>{const panel=navigationRoot.current?.querySelector<HTMLElement>('[aria-label="Visual panel and apply scope"]');panel?.focus();panel?.scrollIntoView({block:"start"});}}>Physical face, edge diagram & scope</button>
        <div className="ui-choice-grid gap-2">{([{ id: "material", title: "Board material", summary: draft.library?.material?.entry.name || draft.materialDescription || "Not specified" }, { id: "edge", title: "Edge banding", summary: `${side}: ${edge.kind === "none" ? "No treatment" : edge.specificationId || (edge.kind ? "Incomplete treatment" : "Not specified")}` }, { id: "face", title: "Good face, grain & finish", summary: `Face ${view.face.toUpperCase()} · ${questions.find(q => q.id === "grain")!.state}` }] as const).map(task => <button type="button" key={task.id} aria-pressed={task.id === question || task.id === "face" && ["grain", "finish"].includes(question)} className={`${button} min-w-0 text-left ${task.id === question || task.id === "face" && ["grain", "finish"].includes(question) ? "border-blue-300/60 bg-blue-300/10" : ""}`} onClick={() => setQuestion(task.id)}><span className="block font-medium">{task.title}</span><span className="mt-1 block break-words text-xs text-slate-400">{task.summary}</span></button>)}</div>
        {propertyEditorSlot}
        <details className="rounded-xl border border-amber-200/15 p-3 text-xs"><summary>Applied role information still needs review</summary>{(["material", "edge", "face", "grain", "finish"] as const).map(k => <button type="button" className="mt-2 block text-left text-blue-100 underline" key={k} onClick={() => setQuestion(k)}>{k === "face" ? "Good face" : k}: {actionSummary(k)}</button>)}<p className="mt-2">Counts can overlap: a provisional board can still lack a grade. These describe applied information, not pending proposals. No manufacturing approval is established.</p></details>
        {fieldControls}
      </section>
    </div>
    </>}
    {error && <p role="alert" className="mt-3 text-sm text-red-200">{error}</p>}
    {unified?<WorkspaceDialog open={reviewOpen&&!!review} title="Review changes" description="Exact fields and physical occurrences · source checked · provisional specification" onClose={()=>setReviewOpen(false)} footer={review&&<button type="button" className="manufacturing-apply-action" aria-describedby={reviewInstructionId} disabled={!confirmed||review.issues.some(i=>i.blocking)} onClick={apply}>Apply to project</button>}>{reviewContent}</WorkspaceDialog>:reviewContent}
  </section>;
  function mergeDraftForCompare(field: PanelProposalField) {
    // Compare only the corresponding editable field; catalogue picks participate too.
    const base = panelPropertyDraft(record);
    return mergeForDiff(base, draft, field);
  }
}
import { mergePanelDraftFields as mergeForFields } from "../../manufacturing";
const mergeForDiff = (base: PanelPropertyDraft, draft: PanelPropertyDraft, field: PanelProposalField) => mergeForFields(base, draft, [field]);

function reviewCatalogueReferences(review: PanelFieldReview): CatalogueReference[] {
  const refs = new Map<string, CatalogueReference>();
  const visit = (value: unknown) => { if (!value || typeof value !== "object") return; const v = value as Record<string, unknown>; if (typeof v.catalogueId === "string" && typeof v.fingerprint === "string" && v.entry) { refs.set(v.fingerprint, value as CatalogueReference); return; } Object.values(v).forEach(visit); };
  review.rows.forEach(row => row.changes.forEach(change => visit(change.after))); return [...refs.values()];
}
function catalogueFacts(ref: CatalogueReference): string {
  const spec = ref.entry.specification; if (spec.status === "unassigned") return "Definition not specified";
  const d = spec.value, missing = "Not specified";
  const facts: string[] = [];
  if (d.kind === "material") facts.push(`Stock: ${d.stockMaterialId}; grade: ${d.grade === null ? "Explicitly not applicable" : d.grade ?? missing}; thickness: ${d.nominalThicknessMm === undefined ? missing : d.nominalThicknessMm + " mm"}`, `Stock orientation: ${d.orientation ? orientationText(d.orientation) : missing}`);
  if (d.kind === "edge-treatment") facts.push(`Treatment: ${d.treatmentKind}; code: ${d.specificationId ?? missing}; material: ${d.materialId ?? missing}; thickness: ${d.nominalThicknessMm === undefined ? missing : d.nominalThicknessMm + " mm"}`);
  if (d.kind === "finish") facts.push(`Finish reference: ${d.specificationId}`);
  facts.push(`Appearance: ${d.appearance ?? missing}`);
  if (d.kind !== "material") facts.push(`Process: ${d.process?.specificationId ?? missing}`);
  facts.push(`Manufacturer codes: ${d.manufacturerCodes.map(c => c.manufacturerId + "=" + c.code).join(", ") || missing}`, `Supplier codes: ${d.supplierCodes.map(c => c.supplierId + "=" + c.code).join(", ") || missing}`);
  return facts.join("\n");
}
