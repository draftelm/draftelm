"use client";
import { useState } from 'react';
import WorkspaceDialog from '../presentation/WorkspaceDialog';
import { orientationText } from '../presentation/engineeringText';
import { panelFaceView } from '../../manufacturing';
import type { FaceKey, PanelPropertyDraft, PanelTopology, PanelViewRotation } from '../../manufacturing';
import { allPhysicalReferencesText, faceRoleText, physicalReferenceRows } from './physicalReferencePresentation';
import './physical-references.css';

/** A read-only view of the current editor context; closing changes no project values. */
export default function PhysicalReferences({topology,face,rotation,requirement,panelName,summary=false}:{topology:PanelTopology;face:FaceKey;rotation:PanelViewRotation;requirement:PanelPropertyDraft['faces']['a'];panelName:string;summary?:boolean|"inline"}) {
  const [open,setOpen]=useState(false),[message,setMessage]=useState('');
  const view=panelFaceView(topology,face,rotation),rows=physicalReferenceRows(topology,face,rotation);
  async function copy(value:string,label:string) {
    try { await navigator.clipboard.writeText(value);setMessage(`${label} copied.`); }
    catch { setMessage('Clipboard unavailable. Allow browser clipboard access and try Copy again.'); }
  }
  const scale=Math.min(136/view.widthMm,72/view.heightMm),width=view.widthMm*scale,height=view.heightMm*scale,x=120-width/2,y=60-height/2;
  const action=<button type="button" className="technical-references-action" aria-haspopup="dialog" onClick={()=>{setMessage('');setOpen(true);}}>Technical references</button>;
  const readable=<div className="physical-orientation-summary">
    <svg viewBox="0 0 240 120" role="img" aria-label={`Panel orientation: Face ${face.toUpperCase()}, ${rotation} degrees`}>
      <rect x={x} y={y} width={width} height={height} rx="3" fill="#e0efeb" stroke="#477c81"/>
      <text x="120" y="64" textAnchor="middle">Face {face.toUpperCase()}</text>
      <text x="120" y={y-9} textAnchor="middle">Top</text><text x="120" y={y+height+17} textAnchor="middle">Bottom</text><text x={x-7} y="64" textAnchor="end">Left</text><text x={x+width+7} y="64">Right</text>
    </svg>
    <p>Face {face.toUpperCase()} · {rotation}°</p>
    <p>Good face: {faceRoleText(requirement.role)}{requirement.goodFace?` · ${requirement.goodFace}`:''}</p>
    <dl className="physical-reference-map">{Object.entries(view.sides).map(([side,edge])=><div key={edge.key}><dt>{side[0].toUpperCase()+side.slice(1)} edge</dt><dd>{edge.lengthMm} mm</dd></div>)}</dl>
    {action}
  </div>;
  return <>
    {summary === "inline" ? readable : summary?<details className="physical-reference-disclosure mt-3 text-xs"><summary>Physical references and local orientation</summary>{readable}</details>:<div className="physical-traceability-launcher">{action}</div>}
    <WorkspaceDialog open={open} onClose={()=>setOpen(false)} size="focused" className="physical-traceability-dialog" title="Technical traceability" description="Read-only physical references · exact values · no changes applied" footer={<><span role="status" className="trace-copy-status">{message}</span><button type="button" onClick={()=>copy(allPhysicalReferencesText(rows),'All technical references')}>Copy all technical references</button></>}>
      {open&&<><p className="trace-panel-context">{panelName} · Face {face.toUpperCase()} · {rotation}°</p>
      <dl className="physical-trace-rows">{rows.map(row=><div className="physical-trace-row" key={row.label} data-reference-label={row.label}>
        <dt>{row.label}<small>{row.detail}</small></dt><dd><code>{row.value}</code></dd>
        <button type="button" className="trace-copy-control" title={`Copy exact ${row.label}`} aria-label={`Copy exact ${row.label}`} onClick={()=>copy(row.value,`${row.label} reference`)}><svg aria-hidden="true" viewBox="0 0 20 20"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M 12 4 V 3 H 3 V 12 H 4"/></svg></button>
      </div>)}</dl>
      <details className="trace-frame-details"><summary>Local frame and outward normals</summary><p>{orientationText(topology.frame.orientation)}</p><p>U × V × T: {topology.frame.size.u} × {topology.frame.size.v} × {topology.frame.size.t} mm</p><dl>{[...topology.faces,...topology.edges].map(item=><div key={item.id}><dt>{item.key==='a'||item.key==='b'?`Face ${item.key.toUpperCase()}`:`Physical ${item.key}`}</dt><dd>Normal: {item.outwardNormal.x}, {item.outwardNormal.y}, {item.outwardNormal.z}</dd></div>)}</dl></details>
      </>}
    </WorkspaceDialog>
  </>;
}
