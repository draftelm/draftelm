"use client";
import { useImperativeHandle, useMemo, useState } from "react";
import type { Ref } from "react";
import type { FurnitureResult } from "../../furniture";
import type { ManufacturingCatalogue, CatalogueReference } from "../../manufacturing/catalogue";
import { catalogueReference } from "../../manufacturing/catalogue";
import type { EdgeKey, PanelManufacturingDocument } from "../../manufacturing/types";
import type { RuleSource } from "../../manufacturing/dimensions/contracts";
import { manufacturingFingerprint as fingerprint } from "../../manufacturing/canonical";
import { createPanelTopology, EDGE_KEYS } from "../../manufacturing/topology";
import { manufacturingNavigationGroups } from "../../manufacturing/groups";
import { appendProcessProfile, buildProcessProfile, known, missing, processProfileDraft, processProfileReference } from "../../manufacturing/process/library";
import type { ProcessProfileEntry, ProcessProfileDraft } from "../../manufacturing/process/library";
import { effectiveProcessAssignment, processAssignmentKey, proposeProcessAssignment } from "../../manufacturing/process/assignments";
import type { ProcessAssignment, ProcessConfiguration, ProcessOverride } from "../../manufacturing/process/assignments";
import { calculateProcessOccurrence } from "../../manufacturing/process/calculations";
import { applyReviewedProcessAssignment, reviewProcessAssignment } from "../../manufacturing/process/workflow";
import type { ProcessReview } from "../../manufacturing/process/workflow";
import WorkspaceDialog from "../presentation/WorkspaceDialog";
import ManufacturingWorkflowBar from "./ManufacturingWorkflowBar";
import ProcessDimensionPreview, { dimensionText } from "./ProcessDimensionPreview";
import { inspectorPanelName } from "./InspectorCategories";
import "./manufacturing-processes.css";

export interface ManufacturingProcessesHandle { openLibrary: () => void; openAssignment: (id: string, path?: string) => void }
interface Props {
  ref: Ref<ManufacturingProcessesHandle>; source: FurnitureResult; document: PanelManufacturingDocument;
  catalogue: ManufacturingCatalogue; config: ProcessConfiguration; projectId: string; activeId: string | null; sourceCurrent: boolean;
  onCatalogue: (c: ManufacturingCatalogue) => void; onApply: (c: ProcessConfiguration) => void;
  onSelect: (ids: string[], activeId?: string) => void; canUndo: boolean; canRestore: boolean; onUndo: () => void; onRestore: () => void;
}
type EdgeFields = { treatment: "" | "none" | "edge-band"; product: string; build: string; prep: string; min: string; max: string; prepMin: string; prepMax: string };
const emptyEdge = (): EdgeFields => ({ treatment: "", product: "", build: "", prep: "", min: "", max: "", prepMin: "", prepMax: "" });
const refKey = (r: CatalogueReference) => fingerprint([r.catalogueId, r.entry.owner, r.entry.id, r.entry.version]);
const profileKey = (e: ProcessProfileEntry) => fingerprint([e.profile.owner, e.profile.pin.id, e.profile.pin.version]);
const numberFact = (s: string) => s.trim() ? known(Number(s)) : missing<number>();
const stringFact = (r: ProcessProfileDraft["rawStockThicknessMm"]) => r.state === "known" ? String(r.value) : "";

function ProcessProfileEditor({ original, version, duplicate, ...p }: Omit<Props,"ref"> & { original: ProcessProfileEntry | null; version: boolean; duplicate: boolean; onSaved: () => void }) {
  const initial = original ? processProfileDraft(original) : null;
  const [id] = useState(() => original && !duplicate ? original.profile.pin.id : `process-${crypto.randomUUID()}`);
  const [name, setName] = useState(original ? duplicate ? `${original.name} copy` : original.name : "");
  const [description, setDescription] = useState(original?.description ?? "");
  const [owner, setOwner] = useState<"company" | "project">(initial?.owner.kind ?? "project"), [ownerId, setOwnerId] = useState(initial?.owner.id ?? p.projectId);
  const [materialKey, setMaterialKey] = useState(initial ? refKey(initial.material) : ""), [system, setSystem] = useState(initial?.materialSystemId ?? "");
  const [raw, setRaw] = useState(initial ? stringFact(initial.rawStockThicknessMm) : "");
  const [sourceKind, setSourceKind] = useState<RuleSource["kind"]>(initial?.source.kind ?? "unverified-user-input");
  const [sourceRef, setSourceRef] = useState(initial?.source.reference ?? ""), [sourceRevision, setSourceRevision] = useState(initial?.source.revision ?? "");
  const [evidence, setEvidence] = useState(initial?.evidence.map(e => `${e.kind} | ${e.reference} | ${e.revision}`).join("\n") ?? "");
  const [unchanged, setUnchanged] = useState(initial?.unchangedFaces ?? false), [family, setFamily] = useState(!!initial);
  const [edges, setEdges] = useState<Record<EdgeKey, EdgeFields>>(() => Object.fromEntries(EDGE_KEYS.map(edge => {
    const e = initial?.edges[edge]; return [edge, e ? { treatment: e.treatment, product: e.product ? refKey(e.product) : "", build: stringFact(e.buildUp), prep: stringFact(e.preparation), min: e.buildRange ? String(e.buildRange.min) : "", max: e.buildRange ? String(e.buildRange.max) : "", prepMin: e.preparationRange ? String(e.preparationRange.min) : "", prepMax: e.preparationRange ? String(e.preparationRange.max) : "" } : emptyEdge()];
  })) as Record<EdgeKey, EdgeFields>);
  const [editing, setEditing] = useState(!original || version || duplicate), [reviewing, setReviewing] = useState(false), [consent, setConsent] = useState(false), [message, setMessage] = useState("");
  const refs = useMemo(() => {
    const entries = p.catalogue.entries.filter(e => e.specification.status !== "unassigned").map(e => catalogueReference(p.catalogue.id, e));
    if (original) entries.push(original.material, ...original.profile.rules.flatMap(r => r.supportedEdge?.product ? [r.supportedEdge.product] : []));
    return [...new Map(entries.map(r => [refKey(r), r])).values()];
  }, [p.catalogue, original]);
  const materials = refs.filter(r => r.entry.kind === "material"), edgeProducts = refs.filter(r => r.entry.specification.status !== "unassigned" && r.entry.specification.value.kind === "edge-treatment" && r.entry.specification.value.treatmentKind === "edge-band");
  const nextVersion = original && !duplicate ? Math.max(...(p.catalogue.processProfiles ?? []).filter(e => e.profile.pin.id === id && fingerprint(e.profile.owner) === fingerprint(original.profile.owner)).map(e => e.profile.pin.version), original.profile.pin.version) + (version || editing ? 1 : 0) : 1;
  const built = useMemo(() => {
    try {
      const material = materials.find(r => refKey(r) === materialKey);
      if (!material) throw new Error("Choose an exact Material library version. Create a material proposal in the existing Material editor if none is available.");
      if (!family) throw new Error("Declare the supported rectangular pre-faced MFC construction family explicitly.");
      if (!name.trim() || !system.trim() || !sourceRef.trim() || !sourceRevision.trim()) throw new Error("Supply a name, material system identity and process source reference/revision.");
      const edgeDefinitions = Object.fromEntries(EDGE_KEYS.map(edge => {
        const e = edges[edge]; if (!e.treatment) throw new Error(`Select E${EDGE_KEYS.indexOf(edge) + 1} treatment explicitly.`);
        const product = e.treatment === "none" ? null : edgeProducts.find(r => refKey(r) === e.product);
        if (product === undefined) throw new Error("Select an exact conventional edge-band product version.");
        const range = e.min.trim() && e.max.trim() ? { min: Number(e.min), max: Number(e.max) } : undefined;
        const preparationRange = e.prepMin.trim() && e.prepMax.trim() ? { min: Number(e.prepMin), max: Number(e.prepMax) } : undefined;
        return [edge, { treatment: e.treatment, product, buildUp: numberFact(e.build), preparation: numberFact(e.prep), ...(range ? { buildRange: range } : {}), ...(preparationRange ? { preparationRange } : {}) }];
      })) as ProcessProfileDraft["edges"];
      const entry = buildProcessProfile({ id, version: nextVersion, name: name.trim(), description, owner: { kind: owner, id: ownerId }, material, materialSystemId: system.trim(), rawStockThicknessMm: numberFact(raw),
        source: { kind: sourceKind, reference: sourceRef.trim(), revision: sourceRevision.trim() }, evidence: evidence.trim() ? evidence.split(/\r?\n/).filter(Boolean).map(line => { const [kind, reference, revision, ...rest] = line.split("|").map(s=>s.trim()); if (rest.length || !reference || !revision) throw new Error("Evidence lines use kind | reference | revision."); return { kind: kind as RuleSource["kind"], reference, revision }; }) : [], edges: edgeDefinitions, unchangedFaces: unchanged });
      // Same strict library boundary is used before enabling review/save.
      processProfileReference(p.catalogue.id, entry); return { entry, error: "" };
    } catch (e) { return { entry: null, error: e instanceof Error ? e.message : "Invalid profile" }; }
  }, [materials, materialKey, family, name, system, sourceRef, sourceRevision, edges, edgeProducts, id, nextVersion, description, owner, ownerId, raw, sourceKind, evidence, unchanged, p.catalogue.id]);
  const preview = useMemo(() => {
    if (!built.entry || !p.activeId || !p.sourceCurrent) return null;
    try { const a: ProcessAssignment = { scope: { kind: "individual", key: p.activeId, componentIds: [p.activeId] }, engineeringRevision: p.source.specificationRevision, profile: processProfileReference(p.catalogue.id, built.entry), overrides: [] };
      return calculateProcessOccurrence(p.source, p.document, { schemaVersion: 1, assignments: [a] }, p.projectId, p.activeId);
    } catch { return null; }
  }, [built.entry, p.activeId, p.sourceCurrent, p.source, p.document, p.projectId, p.catalogue.id]);
  const change = (fn: () => void) => { fn(); setReviewing(false); setConsent(false); setMessage(""); };
  const edgeChange = (key: EdgeKey, values: Partial<EdgeFields>) => change(() => setEdges(old => ({ ...old, [key]: { ...old[key], ...values } })));
  return <div className="process-workspace">
    <p className="process-status">{editing ? `Unreviewed library draft · v${nextVersion} · not applied` : `Immutable library version ${original?.profile.pin.version} · unverified`}</p>
    <fieldset disabled={!editing}><legend>Profile identity and applicability</legend><div className="process-form-grid">
      <label>Profile name<input aria-label="Process profile name" value={name} maxLength={1000} onChange={e=>change(()=>setName(e.target.value))}/></label>
      <label>Owner scope<select aria-label="Process owner scope" value={owner} onChange={e=>change(()=>setOwner(e.target.value as typeof owner))}><option value="project">Project</option><option value="company">Company namespace · local only</option></select></label>
      <label>Owner identity<input aria-label="Process owner identity" value={ownerId} onChange={e=>change(()=>setOwnerId(e.target.value))}/></label>
      <label>Exact material version<select aria-label="Process material version" value={materialKey} onChange={e=>change(()=>setMaterialKey(e.target.value))}><option value="">Choose material</option>{materials.map(r=><option key={refKey(r)} value={refKey(r)}>{r.entry.name} · v{r.entry.version}</option>)}</select></label>
      <label>Material system identity<input aria-label="Process material system" value={system} onChange={e=>change(()=>setSystem(e.target.value))}/></label>
      <label>Raw board thickness · mm<input aria-label="Process raw thickness" inputMode="decimal" value={raw} onChange={e=>change(()=>setRaw(e.target.value))}/></label>
    </div><label>Description<textarea aria-label="Process description" value={description} onChange={e=>change(()=>setDescription(e.target.value))}/></label>
    <label className="process-check"><input aria-label="Declare rectangular pre-faced MFC family" type="checkbox" checked={family} onChange={e=>change(()=>setFamily(e.target.checked))}/>This profile applies only to rectangular pre-faced MFC, with geometry as the required finished envelope.</label>
    <label className="process-check"><input aria-label="Declare unchanged pre-faced surfaces" type="checkbox" checked={unchanged} onChange={e=>change(()=>setUnchanged(e.target.checked))}/>Both pre-faced surfaces and board thickness remain unchanged. This declaration is unverified.</label></fieldset>
    <p>Sequence: initial blank → substrate preparation → prepared substrate → applied edging → required finished. Painted MDF, veneer, laminates, lipping, curved blanks, solid timber and thickness changes are unsupported.</p>
    <fieldset disabled={!editing}><legend>Source and evidence · no trusted approval</legend><div className="process-form-grid"><label>Source category<select aria-label="Process source category" value={sourceKind} onChange={e=>change(()=>setSourceKind(e.target.value as typeof sourceKind))}>{["unverified-user-input","company-process-setting","manufacturer-product-property","manufacturer-supplied-evidence","illustrative"].map(s=><option key={s} value={s}>{s}</option>)}</select></label><label>Source reference<input aria-label="Process source reference" value={sourceRef} onChange={e=>change(()=>setSourceRef(e.target.value))}/></label><label>Source revision<input aria-label="Process source revision" value={sourceRevision} onChange={e=>change(()=>setSourceRevision(e.target.value))}/></label></div><label>Evidence references · one kind | reference | revision per line<textarea aria-label="Process evidence references" value={evidence} onChange={e=>change(()=>setEvidence(e.target.value))}/></label><p>A URL, filename or declaration records provenance. It cannot establish production approval.</p></fieldset>
    <fieldset disabled={!editing}><legend>Independent physical edge rules · Advanced</legend><p>Nominal product thickness and strip width do not supply effective build-up. Blank fields stay missing; enter 0 explicitly when justified. Applicable domain minimum/maximum bound effective build-up; preparation has its own domain. Each applicable domain is supplied by you and is not a manufacturing tolerance.</p>
      <button type="button" onClick={()=>change(()=>setEdges(old=>Object.fromEntries(EDGE_KEYS.map(k=>[k,{...old[k],treatment:"none",product:"",build:"0"}])) as typeof old))}>Declare all four edges untreated · build-up 0</button>
      {EDGE_KEYS.map((key,i)=><details key={key} open={i===0}><summary>E{i+1} · {key} · affects {key.startsWith("u")?"U":"V"}</summary><div className="process-form-grid"><label>Edge treatment<select aria-label={`E${i+1} process treatment`} value={edges[key].treatment} onChange={e=>edgeChange(key,{treatment:e.target.value as EdgeFields["treatment"]})}><option value="">Not supplied</option><option value="none">Explicit untreated</option><option value="edge-band">Conventional edge-band</option></select></label>{edges[key].treatment==="edge-band"&&<label>Edge product version<select aria-label={`E${i+1} process product`} value={edges[key].product} onChange={e=>edgeChange(key,{product:e.target.value})}><option value="">Choose product</option>{edgeProducts.map(r=><option key={refKey(r)} value={refKey(r)}>{r.entry.name} · v{r.entry.version}</option>)}</select></label>}
      {([['build','Effective build-up'],['prep','Preparation removal'],['min','Applicable domain minimum'],['max','Applicable domain maximum'],['prepMin','Preparation domain minimum'],['prepMax','Preparation domain maximum']] as const).map(([field,label])=><label key={field}>{label} · mm<input aria-label={`E${i+1} ${label.toLowerCase()}`} inputMode="decimal" value={edges[key][field]} onChange={e=>edgeChange(key,{[field]:e.target.value})}/></label>)}</div>{i===0&&<button type="button" onClick={()=>change(()=>setEdges(old=>Object.fromEntries(EDGE_KEYS.map(k=>[k,{...old[key]}])) as typeof old))}>Copy E1 rules to E2–E4</button>}</details>)}
    </fieldset>
    {built.error&&<p role="status">Requirements: {built.error}</p>}{preview&&<ProcessDimensionPreview result={preview} draft advanced/>}
    {!p.activeId&&<p>Select a physical component to preview applicability and dimensions.</p>}
    {editing&&<button type="button" disabled={!built.entry} onClick={()=>{setReviewing(true);setConsent(false);}}>Review library version</button>}
    {!editing&&<button type="button" onClick={()=>setEditing(true)}>Edit as a new draft version</button>}
    {reviewing&&built.entry&&<section aria-label="Review process library version"><h3>Review {built.entry.name} · v{nextVersion}</h3><p>{original?`Existing immutable version ${original.profile.pin.version} is retained. ${p.config.assignments.filter(a=>a.profile.entry.profile.pin.id===id).length} assignment(s) keep their current pins until an explicit reviewed migration.`:"New reusable unreviewed profile. No component assignment is created."}</p><p>Material: {built.entry.material.entry.name} v{built.entry.material.entry.version}. Raw thickness: {raw||"Missing"} mm. Source: {sourceRef} / {sourceRevision}.</p>
      <ul>{EDGE_KEYS.map((key,i)=><li key={key}>E{i+1}: {initial?`${stringFact(initial.edges[key].buildUp)||"missing"} / ${stringFact(initial.edges[key].preparation)||"missing"} → `:""}build-up {edges[key].build||"missing"}; preparation {edges[key].prep||"missing"} mm. Build-up domain [{edges[key].min||"missing"}, {edges[key].max||"missing"}]; preparation domain [{edges[key].prepMin||"missing"}, {edges[key].prepMax||"missing"}].</li>)}</ul>
      <label className="process-check"><input type="checkbox" aria-label="Confirm unreviewed library version" checked={consent} onChange={e=>setConsent(e.target.checked)}/>Save this immutable unreviewed library version. This grants no production approval.</label><button type="button" disabled={!consent} onClick={()=>{try{p.onCatalogue(appendProcessProfile(p.catalogue,built.entry!));p.onSaved();}catch(e){setMessage(e instanceof Error?e.message:"Save failed");}}}>Save process profile</button></section>}
    {message&&<p role="alert">{message}</p>}
  </div>;
}

export default function ManufacturingProcesses({ref: controlsRef,source,document:appliedDocument,catalogue,config,projectId,activeId,sourceCurrent,onCatalogue,onApply,onSelect,canUndo,canRestore,onUndo,onRestore}: Props) {
  const [view,setView]=useState<"library"|"editor"|"assignment"|null>(null),[editor,setEditor]=useState<{entry:ProcessProfileEntry|null;version:boolean;duplicate:boolean;epoch:number}>({entry:null,version:false,duplicate:false,epoch:0});
  const [proposal,setProposal]=useState<ProcessAssignment|null>(null),[referenceId,setReferenceId]=useState<string|null>(null),[advanced,setAdvanced]=useState(false),[review,setReview]=useState<ProcessReview|null>(null),[confirmed,setConfirmed]=useState(false),[message,setMessage]=useState("");
  const [overrideValues,setOverrideValues]=useState<Record<string,string>>({}),[overrideRef,setOverrideRef]=useState(""),[overrideRevision,setOverrideRevision]=useState("");
  const profiles=catalogue.processProfiles??[],groups=manufacturingNavigationGroups(source),scopeOptions=groups.flatMap(g=>[g,...g.roles.filter(r=>r.id!==g.id)]);
  function openAssignment(id:string,path?:string) {
    onSelect([id],id);setReferenceId(id);setView("assignment");setMessage("");
    if(!proposal){const existing=effectiveProcessAssignment(config,id);if(existing){setProposal({...structuredClone(existing),scope:{kind:"individual",key:id,componentIds:[id]},engineeringRevision:source.specificationRevision});setOverrideValues(Object.fromEntries(existing.overrides.map(o=>[`${o.edge}/${o.parameter}`,stringFact(o.value)])));setOverrideRef(existing.overrides[0]?.source.reference??"");setOverrideRevision(existing.overrides[0]?.source.revision??"");}}
    if(path){setAdvanced(true);const edge=EDGE_KEYS.find(e=>path.includes(e));if(edge)requestAnimationFrame(()=>requestAnimationFrame(()=>{const field=window.document.querySelector<HTMLInputElement>(`[aria-label="Override E${EDGE_KEYS.indexOf(edge)+1} ${path.includes("preparation")?"preparation-removal-mm":"effective-build-up-mm"}"]`);let node=field?.parentElement;while(node){if(node instanceof HTMLDetailsElement)node.open=true;node=node.parentElement;}field?.focus();field?.scrollIntoView({block:"center"});}));}
  }
  useImperativeHandle(controlsRef,()=>({openLibrary:()=>setView("library"),openAssignment}));
  const targetId=referenceId??activeId;
  const selected=proposal?profiles.find(e=>profileKey(e)===profileKey(proposal.profile.entry))??proposal.profile.entry:null;
  const update=(next:ProcessAssignment|null)=>{setProposal(next);setReview(null);setConfirmed(false);setMessage("");};
  function selectProfile(key:string){const entry=profiles.find(e=>profileKey(e)===key);if(!entry||!targetId)return;update({scope:proposal?.scope??{kind:"individual",key:targetId,componentIds:[targetId]},profile:processProfileReference(catalogue.id,entry),engineeringRevision:source.specificationRevision,overrides:[]});setOverrideValues({});}
  const effectiveProposal=useMemo(()=>{
    if(!proposal)return null;
    const overrides:ProcessOverride[]=Object.entries(overrideValues).map(([key,value])=>{const [edge,parameter]=key.split("/");return {edge:edge as EdgeKey,parameter:parameter as ProcessOverride["parameter"],value:numberFact(value),source:{kind:"project-override",reference:overrideRef,revision:overrideRevision}};});
    return {...proposal,overrides};
  },[proposal,overrideValues,overrideRef,overrideRevision]);
  const preview=useMemo(()=>{
    if(!targetId||!sourceCurrent)return null;
    try {return calculateProcessOccurrence(source,appliedDocument,effectiveProposal?proposeProcessAssignment(config,effectiveProposal,source):config,projectId,targetId);}catch{return null;}
  },[targetId,sourceCurrent,source,appliedDocument,config,projectId,effectiveProposal]);
  const applied=useMemo(()=>{if(!targetId||!sourceCurrent)return null;try{return calculateProcessOccurrence(source,appliedDocument,config,projectId,targetId);}catch{return null;}},[targetId,sourceCurrent,source,appliedDocument,config,projectId]);
  function newEditor(entry:ProcessProfileEntry|null,version=false,duplicate=false){setEditor(old=>({entry,version,duplicate,epoch:old.epoch+1}));setView("editor");}
  const topology=targetId?(()=>{const c=source.components.find(c=>c.kind==="panel"&&c.id===targetId),r=appliedDocument.panels.find(r=>r.componentId===targetId);return c?.kind==="panel"&&r?createPanelTopology(c,r.orientation):null;})():null;
  return <WorkspaceDialog open={view!==null} title={view==="editor"?editor.entry?"Inspect process profile":"New process profile":view==="assignment"?"Manufacturing process assignment":"Manufacturing process library"} size="focused" description="Local project/company configuration · preliminary · no trusted production approval" onClose={()=>setView(null)}>
    {view==="library"&&<div className="process-workspace"><p>Reuse immutable process versions alongside your material, edge and finish libraries. Save libraries locally or download the full project to retain them. Company ownership is a local namespace.</p><button type="button" disabled={editor.epoch>0} onClick={()=>newEditor(null)}>Create draft process profile</button>{editor.epoch>0&&<div className="process-actions"><button type="button" onClick={()=>setView("editor")}>Resume unfinished profile</button><button type="button" onClick={()=>setEditor({entry:null,version:false,duplicate:false,epoch:0})}>Discard unfinished profile form</button></div>}
      {!profiles.length&&<p>No process profiles. First create an exact Material library proposal through Material → Advanced → reusable definitions, then configure the applicable process.</p>}
      {profiles.map(e=><article className="process-library-entry" key={profileKey(e)}><h3>{e.name} · v{e.profile.pin.version}</h3><p>{e.description||"No description supplied"}</p><p>Rectangular pre-faced MFC · {e.material.entry.name} v{e.material.entry.version} · unchanged thickness</p><p className="process-status">{e.profile.approval.status} · production cutting blocked</p><div className="process-actions"><button type="button" disabled={editor.epoch>0} onClick={()=>newEditor(e)}>Inspect profile</button><button type="button" disabled={editor.epoch>0} onClick={()=>newEditor(e,true)}>Create new version</button><button type="button" disabled={editor.epoch>0} onClick={()=>newEditor(e,false,true)}>Duplicate as new profile</button><button type="button" disabled={!activeId||!sourceCurrent} onClick={()=>{if(!activeId)return;setProposal({scope:{kind:"individual",key:activeId,componentIds:[activeId]},profile:processProfileReference(catalogue.id,e),engineeringRevision:source.specificationRevision,overrides:[]});setReferenceId(activeId);setOverrideValues({});setReview(null);setConfirmed(false);setView("assignment");}}>Select for component</button></div></article>)}
    </div>}
    <div hidden={view!=="editor"}>{editor.epoch>0&&<ProcessProfileEditor key={editor.epoch} source={source} document={appliedDocument} catalogue={catalogue} config={config} projectId={projectId} activeId={activeId} sourceCurrent={sourceCurrent} onCatalogue={onCatalogue} onApply={onApply} onSelect={onSelect} canUndo={canUndo} canRestore={canRestore} onUndo={onUndo} onRestore={onRestore} original={editor.entry} version={editor.version} duplicate={editor.duplicate} onSaved={()=>{setMessage("Immutable unreviewed process profile saved in this project library. Existing applied pins are unchanged.");setView("library");setEditor({entry:null,version:false,duplicate:false,epoch:0});}}/>}</div>
    {view==="assignment"&&<div className="process-workspace"><div className="process-actions"><button type="button" onClick={()=>setView("library")}>Browse process library</button><button type="button" aria-pressed={advanced} onClick={()=>setAdvanced(!advanced)}>{advanced?"Basic assignment":"Advanced process inspection"}</button></div>
      <p><strong>{targetId?inspectorPanelName(source,targetId):"Select a physical component"}</strong></p>{proposal&&targetId&&!proposal.scope.componentIds.includes(targetId)&&<p className="process-status">A retained draft targets {proposal.scope.componentIds.map(id=>inspectorPanelName(source,id)).join(", ")}. Inspect its exact scope or restore applied values before configuring this component.</p>}
      {!sourceCurrent&&<p role="alert">Review the changed engineering/applied source before assigning a process. Drafts remain retained.</p>}
      <label>Reusable process profile<select aria-label="Assignment process profile" value={selected?profileKey(selected):""} onChange={e=>selectProfile(e.target.value)}><option value="">Choose a profile version</option>{[...profiles,...selected&&!profiles.some(e=>profileKey(e)===profileKey(selected))?[selected]:[]].map(e=><option key={profileKey(e)} value={profileKey(e)}>{e.name} · v{e.profile.pin.version} · unverified</option>)}</select></label>
      {selected&&<p>Applicability: rectangular pre-faced MFC · exact {selected.material.entry.name} v{selected.material.entry.version}; raw and finished thickness must match. Sources: {selected.profile.source.reference} / {selected.profile.source.revision}. Approval: {selected.profile.approval.status}.</p>}
      {proposal&&<><label>Assignment scope<select aria-label="Process assignment scope" value={`${proposal.scope.kind}:${proposal.scope.key}`} onChange={e=>{const [kind,...rest]=e.target.value.split(":"),key=rest.join(":");const ids=kind==="individual"?[targetId!]:kind==="project"?source.components.filter(c=>c.kind==="panel").map(c=>c.id):scopeOptions.find(g=>g.id===key)!.componentIds;update({...proposal,scope:{kind:kind as ProcessAssignment["scope"]["kind"],key,componentIds:[...ids]},overrides:[],engineeringRevision:source.specificationRevision});setOverrideValues({});}}><option value={`individual:${targetId}`}>Selected individual component</option>{proposal.scope.kind==="individual"&&proposal.scope.key!==targetId&&<option value={`individual:${proposal.scope.key}`}>Retained draft · {inspectorPanelName(source,proposal.scope.key)}</option>}{scopeOptions.map(g=><option key={g.id} value={`group:${g.id}`}>{g.label} · {g.componentIds.length} exact components</option>)}<option value="project:default">Project default · current physical components</option></select></label>
      <p>{proposal.scope.componentIds.length} exact target(s). Individual exceptions are preserved by group/default changes. To replace an exception, review that individual assignment explicitly.</p>
      <details><summary>Inspect exact assignment scope</summary><ul>{proposal.scope.componentIds.map(id=><li key={id}>{inspectorPanelName(source,id)} · {id}</li>)}</ul></details>
      {advanced&&<><h3>Physical mapping and project exceptions</h3>{topology&&<p>U = {topology.frame.orientation.u.sign>0?"+":"−"}{topology.frame.orientation.u.axis.toUpperCase()}, V = {topology.frame.orientation.v.sign>0?"+":"−"}{topology.frame.orientation.v.axis.toUpperCase()}, T = {topology.frame.orientation.normal.sign>0?"+":"−"}{topology.frame.orientation.normal.axis.toUpperCase()}. E1/E2 affect U; E3/E4 affect V.</p>}
        {proposal.scope.kind==="individual"?<><p>Overrides replace exact base rules. Blank enabled values remain missing. Supply provenance; overrides never establish trusted approval.</p><div className="process-form-grid"><label>Override source reference<input aria-label="Override source reference" value={overrideRef} onChange={e=>{setOverrideRef(e.target.value);setReview(null);setConfirmed(false);}}/></label><label>Override source revision<input aria-label="Override source revision" value={overrideRevision} onChange={e=>{setOverrideRevision(e.target.value);setReview(null);setConfirmed(false);}}/></label></div>
        {EDGE_KEYS.map((edge,i)=><details key={edge}><summary>E{i+1} project overrides · {edge}</summary>{(["effective-build-up-mm","preparation-removal-mm"] as const).map(parameter=>{const key=`${edge}/${parameter}`;return <div key={key}><label className="process-check"><input type="checkbox" aria-label={`Override E${i+1} ${parameter}`} checked={key in overrideValues} onChange={e=>{setOverrideValues(old=>{const next={...old};if(e.target.checked)next[key]="";else delete next[key];return next;});setReview(null);setConfirmed(false);}}/>{parameter}</label>{key in overrideValues&&<input aria-label={`E${i+1} override ${parameter}`} inputMode="decimal" value={overrideValues[key]} onChange={e=>{setOverrideValues(old=>({...old,[key]:e.target.value}));setReview(null);setConfirmed(false);}}/>}</div>;})}</details>)}</>:<p>Per-edge project overrides require an explicitly reviewed individual assignment.</p>}
        <details><summary>Advanced scope subset</summary>{(proposal.scope.kind==="project"?source.components.filter(c=>c.kind==="panel").map(c=>c.id):scopeOptions.find(g=>g.id===proposal.scope.key)?.componentIds)?.map(id=><label className="process-check" key={id}><input type="checkbox" checked={proposal.scope.componentIds.includes(id)} onChange={e=>update({...proposal,scope:{...proposal.scope,componentIds:e.target.checked?[...proposal.scope.componentIds,id]:proposal.scope.componentIds.filter(x=>x!==id)}})}/>{inspectorPanelName(source,id)}</label>)}</details>
      </>}
      {preview&&<ProcessDimensionPreview result={preview} draft advanced={advanced}/>}
      <ManufacturingWorkflowBar pending applied={false} fileDirty reason={!sourceCurrent?"Review current source first":null} reviewed={!!review} reviewing={!!review} onReview={()=>{try{if(!effectiveProposal)return;setReview(reviewProcessAssignment(appliedDocument,source,config,effectiveProposal,catalogue,projectId));setConfirmed(false);setMessage("");}catch(e){setMessage(e instanceof Error?e.message:"Review failed");}}}/>
      {review&&<section aria-label="Reviewed process Apply"><h3>Review exact process changes</h3><p>{review.componentIds.length} affected physical components · {review.proposedScopeIds.length} in the proposed scope · {review.preservedExceptions.length} preserved exceptions · trusted approval unavailable.</p><p>{review.removedFromScope.length} removed from scope. Their effective fallback profile or unassigned state is included below; this membership change requires the same reviewed consent.</p><ul>{review.rows.map(row=><li key={row.componentId}><strong>{inspectorPanelName(source,row.componentId)}</strong><p>{row.before} → {row.after}{row.preserved?" · individual/group exception preserved":""}. Effective source: {row.assignmentSource}.</p><p>Previous initial blank: {dimensionText(row.previous.cuttingBlank)}. Proposed: {dimensionText(row.proposed.cuttingBlank)}.</p><p>Explicit project overrides: {row.previousOverrides.length} → {row.proposedOverrides.length}.</p><details><summary>Finished and prepared comparison</summary><p>Finished: {dimensionText(row.previous.finished)} → {dimensionText(row.proposed.finished)}</p><p>Prepared: {dimensionText(row.previous.preparedSubstrate)} → {dimensionText(row.proposed.preparedSubstrate)}</p></details></li>)}</ul>
      <p>Existing unverified approval assertions cannot transfer eligibility. Source, evidence, rule, geometry or process changes invalidate prior calculation fingerprints.</p>
      {review.conflicts.length>0&&<div role="alert"><h4>Conflicts · Apply blocked</h4><ul>{[...new Set(review.conflicts)].map(s=><li key={s}>{s}</li>)}</ul></div>}
      <details open={!!review.missingRequirements.length}><summary>Missing requirements · {review.missingRequirements.length}</summary><ul>{review.missingRequirements.map((m,i)=><li key={i}>{inspectorPanelName(source,m.componentId)} · {m.path}: {m.message}</li>)}</ul></details>
      <label className="process-check"><input type="checkbox" aria-label="Confirm reviewed process scope" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>I reviewed these exact components, dimension previews, preserved exceptions and unresolved requirements. Apply configuration with no production approval.</label>
      <button type="button" disabled={!confirmed||!!review.conflicts.length||!sourceCurrent} onClick={()=>{try{if(!effectiveProposal)return;onApply(applyReviewedProcessAssignment(appliedDocument,source,config,effectiveProposal,catalogue,projectId,review,confirmed));setProposal(null);setOverrideValues({});setReview(null);setConfirmed(false);setMessage("Process configuration applied to the reviewed scope. Save project to retain it. Production cutting remains blocked.");}catch(e){setMessage(e instanceof Error?e.message:"Apply failed");setConfirmed(false);}}}>Apply process to project</button></section>}
      <div className="process-actions"><button type="button" onClick={()=>{update(null);setOverrideValues({});setMessage("Process draft restored to applied state. Other component drafts are retained.");}}>Restore applied process values</button></div></>}
      {applied&&<details open={!proposal}><summary>Applied project process · separate from draft</summary><p>Effective assignment: {effectiveProcessAssignment(config,targetId!)?processAssignmentKey(effectiveProcessAssignment(config,targetId!)!):"None"}</p><ProcessDimensionPreview result={applied} advanced={advanced}/></details>}
      <div className="process-actions"><button type="button" disabled={!canUndo||!sourceCurrent} onClick={()=>{onUndo();setReview(null);setConfirmed(false);}}>Undo process Apply</button><button type="button" disabled={!canRestore||!sourceCurrent} onClick={()=>{onRestore();setReview(null);setConfirmed(false);}}>Restore undone process Apply</button></div>
    </div>}
    <details className="process-message"><summary>Saving process work</summary><p>Save project retains saved library versions, applied assignments and overrides. Unfinished profile and assignment forms stay in this session only; closing retains them. Apply and file download are separate steps.</p></details>
    {message&&<p className="process-message" role="status">{message}</p>}
  </WorkspaceDialog>;
}
