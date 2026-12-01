"use client";
import AppliedDimensions from "./AppliedDimensions";
import type { FurnitureResult } from "../../furniture";
import { collectCatalogueReferences, createPanelTopology, MANUFACTURING_COLUMNS, panelFaceView, panelPropertyDraft } from "../../manufacturing";
import type { PanelManufacturingDocument } from "../../manufacturing";
import type { WorkshopOccurrence } from "../../manufacturing/schedulePresentation";
import { panelPropertyNotes } from "../../manufacturing/schedule";
import { TechnicalPayload, TechnicalReference } from "../presentation/TechnicalSourceDetails";
import { referenceSummary } from "../presentation/engineeringText";
import { inspectorPanelName } from "./InspectorCategories";
import PhysicalReferences from "./PhysicalReferences";
import { ProductDetails } from "./ManufacturingProductChooser";

/** Applied-data projection only; no editable copy or new selection owner. */
export default function InspectionOccurrence({ occurrence, source, properties, onEdit, onDrawing }: { occurrence: WorkshopOccurrence; source: FurnitureResult; properties: PanelManufacturingDocument; onEdit: (category: "material"|"edge"|"grain"|"face"|"finish"|"general") => void; onDrawing?: () => void }) {
  const record=properties.panels.find(p=>p.componentId===occurrence.row.componentId)!;
  const panel=source.components.find(p=>p.id===record.componentId)!;
  if(panel.kind!=="panel")return null;
  const topology=createPanelTopology(panel,record.orientation),view=panelFaceView(topology,"a",0),draft=panelPropertyDraft(record);
  return <section className="inspection-occurrence" aria-label="Applied component specification">
    <h3>{inspectorPanelName(source,record.componentId)}</h3><p>Applied specifications only · pending drafts are retained in the editor. Nominal sizes in mm; cutting and finished sizes are not verified.</p>
    <div className="inspection-corrective-actions">{(["material","edge","grain","face","finish"] as const).map(category=><button type="button" key={category} onClick={()=>onEdit(category)}>Edit {category==="edge"?"edging":category==="face"?"faces":category}</button>)}{onDrawing&&<button type="button" onClick={onDrawing}>View manufacturing drawing</button>}</div>
    <dl className="inspection-ten-fields">{MANUFACTURING_COLUMNS.map((label,i)=><div key={label} data-inspection-detail-field={label}><dt>{label}</dt><dd>{i===1?inspectorPanelName(source,record.componentId):referenceSummary(occurrence.row.cells[i])}</dd></div>)}</dl>
    <AppliedDimensions occurrence={occurrence.row.manufacturingDimensions}/><h4>Faces, physical edges & existing requirements</h4><p>Edge names use Face A at 0°. Your editor’s retained physical view is unchanged.</p><dl className="inspection-requirements">{panelPropertyNotes(record).filter(n=>n.label!=="Finished dimensions").map(note=><div key={note.label}><dt>{Object.entries(view.sides).find(([,edge])=>edge.key===note.label)?.[0] ? `${Object.entries(view.sides).find(([,edge])=>edge.key===note.label)![0]} edge · Face A / 0°` : note.label}</dt><dd>{referenceSummary(note.text)}</dd></div>)}</dl>
    <PhysicalReferences topology={topology} face="a" rotation={0} requirement={draft.faces.a} panelName={inspectorPanelName(source,record.componentId)}/>
    {collectCatalogueReferences({...properties,panels:[record]}).map(pin=><details key={pin.fingerprint}><summary>{pin.entry.name} · pinned v{pin.entry.version} · {pin.entry.specification.status}</summary><ProductDetails entry={pin.entry}/></details>)}
    <details className="inspection-exact-source"><summary>Exact occurrence, BOM, variant & supplied evidence</summary><TechnicalReference label="Physical occurrence" value={record.componentId}/><TechnicalReference label="Source BOM" value={occurrence.row.sourceBomId}/><TechnicalReference label="Manufacturing variant" value={occurrence.row.variantId}/><TechnicalPayload value={record}/></details>
  </section>;
}
