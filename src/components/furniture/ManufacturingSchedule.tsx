"use client";
import { TechnicalReference, TechnicalPayload } from "../presentation/TechnicalSourceDetails";
import { useMemo, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import { collectCatalogueReferences, MANUFACTURING_COLUMNS } from "../../manufacturing";
import type { PanelManufacturingDocument } from "../../manufacturing";
import { createWorkshopSchedule } from "../../manufacturing/schedulePresentation";
import { createManufacturingReview, REVIEW_LABELS } from "../../manufacturing/reviewIssues";
import type { PanelNavigationRequest, ReviewCategory } from "../../manufacturing/reviewIssues";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import { ProductDetails } from "./ManufacturingProductChooser";
const button = "rounded-lg border border-white/20 px-3 py-2 text-left text-xs hover:bg-white/10";
const selectClass = "ml-2 max-w-full rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-sm";

export default function ManufacturingSchedule({ query = "", filterIds, view = "all", properties, source, syntheticExample, activeId, onNavigate }: { query?: string; filterIds?: string[]; view?: "all" | "issues"; properties: PanelManufacturingDocument | null; source: FurnitureResult; syntheticExample: boolean; activeId: string | null; onNavigate: (request: PanelNavigationRequest) => void }) {
  const review = useMemo(() => createManufacturingReview(source, properties), [source, properties]);
  const displayedIssues = review.issues.filter(issue => (!filterIds || !issue.componentIds.length || issue.componentIds.some(id => filterIds.includes(id))) && [issue.title,...issue.evidence.map(e=>e.message),...issue.componentIds.map(id=>panelLabel(source,id))].join(" ").toLowerCase().includes(query.toLowerCase()));
  const current = review.current;
  const groups = useMemo(() => current && properties ? createWorkshopSchedule(source, properties) : [], [current, source, properties]);
  const [filter, setFilter] = useState("all"), [roleFilter, setRoleFilter] = useState("all"), [category, setCategory] = useState<ReviewCategory | null>(null);
  const filtered = groups.filter(g => filter === "all" || g.id === filter), roles = filtered.flatMap(g => g.roles.map(r => ({ ...r, groupLabel: g.label })));
  const visible = filtered.map(g => ({ ...g, roles: g.roles.filter(r => roleFilter === "all" || r.id === roleFilter) })).filter(g => g.roles.length);
  const occurrences = groups.flatMap(g => g.roles.flatMap(r => r.occurrences));
  const request = (componentId?: string, target: PanelNavigationRequest["target"] = { category: "general" }) => onNavigate({ ...review.proof, componentId, target });
  return <section aria-label="Panel manufacturing schedule" className="ui-form-surface mt-4 min-w-0 space-y-4 rounded-xl border border-white/10 p-3 sm:p-4">
    <div><h3 className="text-lg font-medium">{view === "issues" ? "Manufacturing issues" : "Panel manufacturing schedule"}</h3><p className="mt-1 text-sm text-slate-300">{review.current ? `${occurrences.length} physical occurrences · ${occurrences.reduce((n, o) => n + o.row.quantity, 0)} panels` : "Current schedule withheld — source or applied bindings require review"}</p><p className="mt-1 text-xs text-amber-100">{syntheticExample ? "SYNTHETIC EXAMPLE. " : ""}Applied specifications only · preliminary · not approved for manufacture or purchasing.</p><p className="mt-1 text-xs text-slate-400">Sizes are nominal blanks, L × W × T in millimetres. Verified cutting allowances and finished sizes are not established. Role summaries retain individual specifications; they do not establish interchangeability.</p></div>
    <section aria-label="Manufacturing review issues" className="rounded-xl border border-amber-200/20 p-3">
      <h4 className="text-sm font-medium">Review items</h4><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(REVIEW_LABELS) as ReviewCategory[]).map(key => {
        const issues = review.issues.filter(i => i.category === key), panels = new Set(issues.flatMap(i => i.componentIds)).size;
        return <button type="button" key={key} className={button} aria-expanded={category === key} onClick={() => setCategory(category === key ? null : key)}>{REVIEW_LABELS[key]} · {issues.length} items{panels ? ` / ${panels} panels` : ""}</button>;
      })}</div><p className="mt-2 text-xs text-slate-400">Missing or provisional information is a review item, not a geometry blocker. Optional matching and additional requirements are informational unless the domain reports an actual error.</p>
      {category && <div className="mt-3 space-y-2" aria-label={REVIEW_LABELS[category]}>{review.issues.filter(i => i.category === category).map(issue => <details key={issue.id} className="rounded-lg border border-white/10 p-3" data-review-category={issue.category}>
        <summary className="cursor-pointer text-sm">{issue.title} · {issue.componentIds.length ? `${issue.componentIds.length} affected ${issue.componentIds.length === 1 ? "panel" : "panels"}` : "project source"}</summary>
        <p className="mt-2 text-xs text-slate-400">{issue.generic ? "Generic review: no exact editable field is established, or the source/binding is not current." : `Opens ${issue.target.category}${issue.target.face ? ` on face ${issue.target.face.toUpperCase()}` : ""}${issue.target.edge ? ` for physical edge ${issue.target.edge}` : ""}. Choose the exact occurrence; opening changes no specification.`}</p>
        {issue.generic && issue.componentIds.length > 0 && <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto text-xs">{issue.componentIds.map(id => <li key={id}>{review.current ? <button type="button" className={button} onClick={() => request(id)}>Review {panelLabel(source, id)} · panel context</button> : panelLabel(source, id)}</li>)}</ul>}
        {issue.generic ? <button type="button" className={`${button} mt-2`} onClick={() => request()}>Review source and panel context</button> : <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">{issue.componentIds.map(id => <li key={id}><button type="button" className={button} onClick={() => request(id, issue.target)}>Review {panelLabel(source, id)}</button></li>)}</ul>}
        <details className="mt-3 text-xs"><summary>Diagnostic evidence and source references · {issue.evidence.length}</summary><p className="mt-2">Category: {issue.category}. These are existing domain diagnostics, not manufacturing approval.</p><ul className="mt-2 space-y-3">{issue.evidence.map((e, i) => <li key={i} className="break-words"><strong>{e.origin} / {e.code} / {e.severity}</strong><p>{e.message}</p><p className="engineering-identifier">Occurrence: {e.componentId ?? e.componentIds?.join(", ") ?? "project source"}{e.path ? ` · ${e.path}` : ""}</p></li>)}</ul></details>
      </details>)}{!displayedIssues.some(i => i.category === category) && <p className="text-sm">No supported items in this category. This does not grant manufacturing approval.</p>}</div>}
    </section>
    {view !== "issues" && review.current && <>
      <div className="flex flex-wrap gap-3 text-sm"><label>Group<select aria-label="Schedule group" value={filter} className={selectClass} onChange={e => { setFilter(e.target.value); setRoleFilter("all"); }}><option value="all">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.label} · {g.quantity}</option>)}</select></label><label>Role<select aria-label="Schedule role" value={roleFilter} className={selectClass} onChange={e => setRoleFilter(e.target.value)}><option value="all">All roles</option>{roles.map(r => <option key={r.id} value={r.id}>{r.groupLabel} / {r.label} · {r.quantity}</option>)}</select></label><span role="status" className="self-center text-xs text-slate-400">{visible.reduce((n, g) => n + g.roles.reduce((s, r) => s + r.quantity, 0), 0)} panels shown · filtering changes no engineering quantities</span></div>
      {visible.map(group => <section key={group.id} aria-label={`Schedule ${group.label}`} className="space-y-2"><h4 className="border-b border-white/10 pb-2 text-sm font-medium">{group.label} · {group.quantity} {group.quantity === 1 ? "panel" : "panels"} in group</h4>{group.roles.map(role => <details key={role.id} className="rounded-xl border border-white/15 p-3" data-schedule-role={role.id}>
        <summary className="cursor-pointer"><strong className="text-sm">{role.label} · {role.quantity} {role.quantity === 1 ? "panel" : "panels"}</strong><span className="ml-2 text-xs text-slate-400">Choose an occurrence to edit</span><span className="mt-2 ui-summary-grid min-w-0 gap-2 text-xs"><span><span className="text-slate-400">Nominal size: </span>{role.sizes}</span><span><span className="text-slate-400">Material: </span>{role.materials}</span><span><span className="text-slate-400">Grain: </span>{role.grains}</span><span><span className="text-slate-400">Edges: </span>{role.edges}</span></span></summary>
        <p className="mt-3 text-xs text-slate-400">{role.occurrences.length} individual occurrences · {role.variantCount} manufacturing variant reference{role.variantCount === 1 ? "" : "s"}. This role summary makes no equivalence or interchangeability claim. Edge labels use Face A at 0°.</p>
        <ul className="mt-3 space-y-3">{role.occurrences.map(o => {
          const record = properties!.panels.find(p => p.componentId === o.row.componentId)!;
          const pins = collectCatalogueReferences({ ...properties!, panels: [record] });
          return <li key={o.row.id} data-manufacturing-row={o.row.componentId} data-manufacturing-variant={o.row.variantId} className="rounded-lg border border-white/10 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2"><button type="button" aria-current={activeId === o.row.componentId ? "true" : undefined} className="text-left text-sm text-blue-200 underline underline-offset-4" aria-label={`Open ${o.label} in Panel Setup`} onClick={() => request(o.row.componentId)}>{o.label}</button><span className="text-xs">Qty {o.row.quantity} · nominal {o.nominal}</span></div>
            <div className="mt-2 ui-form-grid min-w-0 gap-2 text-xs"><p>Material: {o.material}</p><p>Grain: {o.grain}</p><p>Edges, A / 0°: {o.edges}</p><p>Finish: {o.finish}</p></div>
            <details className="mt-3 text-xs"><summary>Full details · ten manufacturing fields</summary><dl className="mt-3 ui-form-grid gap-3">{MANUFACTURING_COLUMNS.map((label, i) => <div key={label} data-schedule-field={label} className="min-w-0"><dt className="text-slate-400">{label}</dt><dd className="mt-1 whitespace-pre-line break-words">{o.row.cells[i]}</dd></div>)}</dl><p className="mt-3">L × W × T is the engine&apos;s nominal blank projection. Finished dimensions remain Not specified. P = provisional; V = supplied verification only.</p>
              <details className="mt-3"><summary>Physical identity, BOM, variant and applied requirements</summary><p className="mt-2 engineering-identifier">Occurrence: {o.row.componentId}<br />Source BOM: {o.row.sourceBomId}</p><p className="mt-2">Manufacturing interchangeability is not assessed.</p><details className="mt-2"><summary>Exact variant reference</summary><TechnicalReference label="Manufacturing variant" value={o.row.variantId} /></details><TechnicalPayload value={record} /></details>
              {pins.map(ref => <details key={ref.fingerprint} className="mt-3"><summary>{ref.entry.name} · pinned v{ref.entry.version} · {ref.entry.specification.status}</summary><ProductDetails entry={ref.entry} /></details>)}
            </details>
          </li>;
        })}</ul>
      </details>)}</section>)}
    </>}
    <details className="text-xs text-slate-400"><summary>Schedule revision and applied source</summary><p className="mt-2">Every issue action is checked against this source revision and applied-document fingerprint again before navigation. Schedule filters and navigation intents are session-only; project schema v1 is unchanged.</p><TechnicalReference label="Engineering revision" value={review.proof.engineeringRevision} /><TechnicalReference label="Applied specification" value={review.proof.appliedFingerprint} /><TechnicalPayload value={review.proof} /></details>
  </section>;
}
