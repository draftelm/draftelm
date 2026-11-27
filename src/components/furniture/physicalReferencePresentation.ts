import { panelFaceView } from '../../manufacturing';
import type { FaceKey, PanelTopology, PanelViewRotation } from '../../manufacturing';

export interface PhysicalReferenceRow { label: string; value: string; detail: string }
/** Read existing topology identities; these rows are never an engineering identity. */
export function physicalReferenceRows(topology: PanelTopology, face: FaceKey, rotation: PanelViewRotation): PhysicalReferenceRow[] {
  const view=panelFaceView(topology,face,rotation);
  return [
    {label:'Physical occurrence',value:topology.componentId,detail:'Exact selected physical panel'},
    ...topology.faces.map(f=>({label:`Face ${f.key.toUpperCase()}`,value:f.id,detail:f.key===face?'Displayed face':'Opposite face'})),
    ...Object.entries(view.sides).map(([side,edge])=>({label:`${side[0].toUpperCase()+side.slice(1)} edge`,value:edge.id,detail:`${edge.lengthMm} mm · physical ${edge.key}`})),
  ];
}
/** Clipboard text includes each original exact value, without decoding or shortening. */
export function allPhysicalReferencesText(rows: readonly PhysicalReferenceRow[]): string {
  return rows.map(row=>`${row.label}: ${row.value}`).join('\n');
}
export function faceRoleText(role: string): string {
  return ({'':'Not specified',decorative:'Decorative, visible in use','decorative-hidden':'Decorative; visibility not required',reverse:'Reverse; visibility not required','reverse-visible':'Reverse, visible in use',visible:'Required visible in use',ordinary:'No appearance or visibility role'} as Record<string,string>)[role]??role;
}
