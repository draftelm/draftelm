"use client";
import WorkspaceTabs from "./WorkspaceTabs";
import WorkspaceIcon from "./WorkspaceIcon";
import WorkspaceMenu from "./WorkspaceMenu";

export type ProjectTool = "library" | "local" | "source";
export default function WorkspaceNavigation({ value, onChange, onInspection, onDrawings, onTool, onOriginal, pendingCount }: {
  value: "design" | "manufacturing"; onChange: (value: "design" | "manufacturing") => void;
  onInspection: () => void; onDrawings: () => void; onTool: (tool: ProjectTool) => void; onOriginal: () => void; pendingCount: number;
}) {
  return <nav className="workspace-navigation" aria-label="Project workspace navigation">
    <div className="workspace-workflows">
      <WorkspaceTabs compact panelId="unified-stage" id="unified-task" label="Unified project views" value={value} onChange={onChange} items={[
        {id:"design",label:"Design",icon:<WorkspaceIcon name="design"/>},
        {id:"manufacturing",label:"Manufacturing",icon:<WorkspaceIcon name="manufacturing"/>},
      ]}/>
      <button type="button" className="workspace-destination workflow-bom" aria-label="BOM / inspection" aria-haspopup="dialog" onClick={onInspection}><WorkspaceIcon name="bom"/><span>BOM</span></button>
      <button type="button" id="workspace-drawings-launcher" className="workspace-destination workflow-drawings" aria-haspopup="dialog" onClick={onDrawings}><WorkspaceIcon name="drawings"/><span>Drawings</span></button>
    </div>
    <div className="workspace-navigation-status"><span className="workspace-preliminary"><span aria-hidden="true">◇</span> Preliminary</span><span className="workspace-draft-count" data-pending={pendingCount>0} role="status">{pendingCount} pending panel drafts · not applied</span></div>
    <WorkspaceMenu label="Project tools" icon="settings" className="workspace-project-tools">
      <p className="workspace-menu-caption">Project settings & local libraries</p>
      <button type="button" onClick={()=>onTool("library")}><WorkspaceIcon name="library"/>Company / project library</button>
      <button type="button" onClick={()=>onTool("source")}><WorkspaceIcon name="source"/>Source & revision details</button>
      <button type="button" onClick={()=>onTool("local")}><WorkspaceIcon name="recovery"/>Legacy local tools</button>
      <button type="button" onClick={onOriginal}><WorkspaceIcon name="restore"/>Use original workspace</button>
    </WorkspaceMenu>
  </nav>;
}
