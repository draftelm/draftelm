"use client";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { useMemo, useState } from "react";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import { createManufacturingReview, REVIEW_LABELS } from "../../manufacturing/reviewIssues";
import type { PanelNavigationRequest, ReviewCategory } from "../../manufacturing/reviewIssues";
import { panelLabel } from "../../manufacturing/schedulePresentation";
import type { DrawingDocument } from "../../drawings";
import { referencedPanelSheets } from "../../drawings/outputPackages";
const button = "rounded-lg border border-white/20 px-3 py-2 text-left text-xs hover:bg-white/10";

export default function DrawingReview({ source, properties, document, onNavigate, onSheet }: { source: FurnitureResult; properties: PanelManufacturingDocument | null; document: DrawingDocument | null; onNavigate: (request: PanelNavigationRequest) => void; onSheet: (id: string) => void }) {
  const review = useMemo(() => createManufacturingReview(source, properties), [source, properties]);
  const [category, setCategory] = useState<ReviewCategory | null>(null);
  return <section aria-label="Drawing review items" className="drawing-review mt-4 min-w-0 rounded-xl border border-amber-200/20 p-3">
    <h4 className="text-sm font-medium">Review before sharing</h4>
    <p className="mt-1 text-xs text-slate-400">Project evidence remains unresolved even when its property sheets are excluded. Optional matching and additional notes are informational unless the domain reports an error. Opening an item applies nothing.</p>
    <div className="mt-3 flex flex-wrap gap-2">{(Object.keys(REVIEW_LABELS) as ReviewCategory[]).map(key => <button key={key} type="button" className={button} aria-expanded={category === key} onClick={() => setCategory(category === key ? null : key)}>{REVIEW_LABELS[key]} · {review.issues.filter(i => i.category === key).length} items</button>)}</div>
    {category && <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">{review.issues.filter(i => i.category === category).map(issue => <details key={issue.id} data-drawing-issue={issue.category} className="rounded-lg border border-white/10 p-3">
      <summary className="cursor-pointer text-sm">{issue.title} · {issue.componentIds.length ? `${issue.componentIds.length} affected panels` : "project source"}</summary>
      <p className="mt-2 text-xs">{issue.generic ? "General source / panel review" : `Review ${issue.target.category}${issue.target.face ? ` · face ${issue.target.face.toUpperCase()}` : ""}${issue.target.edge ? ` · physical ${issue.target.edge}` : ""}`}. No manufacturing release is established.</p>
      <ul className="mt-2 space-y-2">{issue.componentIds.map(id => {
        const sheets = referencedPanelSheets(document, id);
        return <li key={id} className="rounded-lg bg-white/5 p-2 text-xs"><p>{panelLabel(source, id)}</p>
          {review.current && <button type="button" className={`${button} mt-2`} onClick={() => onNavigate({ ...review.proof, componentId: id, target: issue.generic ? { category: "general" } : issue.target })}>Edit {panelLabel(source, id)} · {issue.generic ? "panel context" : issue.target.category}</button>}
          {sheets.length > 0 ? <details className="mt-2"><summary>Sheets referencing this panel · {sheets.length}</summary><p className="mt-2 text-slate-400">Actual generated panel references; these do not establish an issue-specific section or diagnosis.</p><ul className="mt-2 space-y-1">{sheets.map(s => <li key={s.id}><button type="button" className={button} onClick={() => onSheet(s.id)}>View sheet {s.metadata.number} · {s.metadata.subject}</button></li>)}</ul></details> : <p className="mt-2 text-slate-400">No sheet with a direct panel reference in this package.</p>}
        </li>;
      })}</ul>
      {(issue.generic || !review.current) && <button type="button" className={`${button} mt-2`} onClick={() => onNavigate({ ...review.proof, target: { category: "general" } })}>Review project source</button>}
      <details className="mt-3 text-xs"><summary>Evidence & revision · {issue.evidence.length} records</summary><details className="mt-2"><summary>Technical source details</summary><TechnicalReference label="Engineering revision" value={review.proof.engineeringRevision} /></details><p>Actions recheck the source evidence and applied specification fingerprint.</p><ul className="mt-2 space-y-2">{issue.evidence.map((e, i) => <li key={i} className="break-words">{e.origin} / {e.code} / {e.severity}<p>{e.message}</p><p className="engineering-identifier">{e.componentId ?? e.componentIds?.join(", ") ?? "Project source"}{e.path ? ` · ${e.path}` : ""}</p></li>)}</ul></details>
    </details>)}{!review.issues.some(i => i.category === category) && <p className="text-xs">No supported items in this category. This does not grant approval.</p>}</div>}
  </section>;
}
