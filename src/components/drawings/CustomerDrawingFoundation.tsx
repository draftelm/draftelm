"use client";
import { useState } from "react";
import type { FurnitureResult } from "../../furniture";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { DrawingSourceBindingV1 } from "../../drawings/audiences";
import { TechnicalReference } from "../presentation/TechnicalSourceDetails";

/** Honest availability and applied-source inspection; not a drawing preview. */
export default function CustomerDrawingFoundation({ hidden, projectIdentity, drawingProjectName, source, applied, binding, pendingCount }: {
  hidden: boolean;
  projectIdentity?: { id: string; name: string }; drawingProjectName: string; source: FurnitureResult;
  applied?: PanelManufacturingDocument; binding: DrawingSourceBindingV1 | null; pendingCount: number;
}) {
  // The existing new-project ID is session-generated. Resolve exact references
  // on explicit inspection, after hydration, rather than rendering an SSR ID.
  const [referencesOpen,setReferencesOpen]=useState(false);
  return <section hidden={hidden} role="tabpanel" id="drawing-audience-panel-customer" aria-labelledby="drawing-audience-tab-customer" tabIndex={0} className="customer-drawing-foundation">
    <div className="customer-drawing-introduction"><span className="drawing-availability">Architecture foundation · Phase 5UX.9A</span><h3>Customer drawing generation is planned for 5UX.9B</h3><p>No customer sheet preview or customer PDF is generated yet. Manufacturing Drawings retains the existing technical packages.</p></div>
    <div className="customer-foundation-grid">
      <section><h4>Applied project source</h4><dl><dt>Project</dt><dd>{projectIdentity?.name ?? "Project identity unavailable"}</dd><dt>Drawing title</dt><dd>{drawingProjectName}</dd><dt>Source status</dt><dd>{binding ? "Current engineering revision and applied specifications checked" : "Source unavailable or bindings need review; no customer output is available"}</dd><dt>Physical panels</dt><dd>{source.components.filter(p=>p.kind==="panel").length} source occurrences</dd><dt>Catalogue evidence</dt><dd>{binding ? binding.cataloguePinFingerprints.length+" pinned definitions; supplied status remains unchanged" : "Withheld until source bindings are current"}</dd></dl><p>{pendingCount ? `${pendingCount} panel draft(s) remain outside applied drawing inputs.` : "Drawing inputs use applied project values."} No customer or manufacturing approval is recorded by audience selection.</p></section>
      <section><h4>Planned presentation</h4><ul><li>Colour presentation with indicative and provisional appearance identified</li><li>Front, side, plan and relevant interior views; optional 3D presentation</li><li>Overall closed furniture dimensions, including projecting fronts</li><li>Applied material and finish summaries, customer notes and company branding</li></ul><p>These are development requirements, not available configuration controls. Supplier textures and verified finished sizes are not inferred.</p></section>
      <section><h4>Customer review</h4><p>No customer review record exists in this phase. Future review must identify the exact source revision, presentation, sheets, output and reviewer. Design review will remain separate from manufacturing release.</p><p>Audience choice is session-only. Save project retains the existing schema-v1 manufacturing settings; opening a project starts on Manufacturing Drawings.</p></section>
    </div>
    {binding && applied && <details className="customer-source-references" onToggle={event=>setReferencesOpen(event.currentTarget.open)}><summary>Exact applied source references</summary>{referencesOpen&&<>{projectIdentity&&<TechnicalReference label="Project identity" value={projectIdentity.id}/>}<TechnicalReference label="Engineering revision" value={binding.engineeringRevision}/><TechnicalReference label="Applied specification" value={binding.appliedFingerprint}/><TechnicalReference label="Source evidence" value={binding.sourceEvidenceFingerprint}/></>}</details>}
  </section>;
}
