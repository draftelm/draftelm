# Manual component inspection plan — Phase 5UX.8B

Original plan: 28 November 2026. **Numeric single-panel foundation is now implemented in Phase 5UX.10A**; [current report](5ux10a-manual-component-inspection.md). The drag/group wireframe and proposals below remain future work where explicitly superseded by the implementation contract at the end.

## Purpose and scope

Select an exact physical panel and translate its displayed instance using an X/Y/Z gizmo, mouse drag or numeric millimetre offsets. Support an explicitly selected group with the same translation, Reset selected and Reset all manual offsets. Preserve the existing automatic Assembly/Individual Panels explosion and demo drawer movement. No rotation, scaling, free modelling, placement constraint solving or manufacturing edits are implied.

Current [`PanelObject`](../src/components/furniture/PanelObject.tsx) raycasts `componentId`, [`FurnitureProjectSession`](../src/components/furniture/FurniturePreview.tsx) owns shared selection and viewer requests, and [`SceneTransforms`](../src/components/furniture/SceneTransforms.tsx) animates display-only drawer and panel offsets. These are reusable foundations. Current explosion and drawer opening are not arbitrary manual translation tools.

## Original XYZ inspection wireframe

```text
┌ Design · Chest of drawers                    Viewer-only movement      ┐
├──────────────────┬─────────────────────────────────┬───────────────────┤
│ ASSEMBLY         │ [Select] [Move XYZ] [Fit]         │ MOVE SELECTION    │
│ Drawer 1         │                                  │ 1 exact component │
│   Front ← active │          Y ↑                     │ Drawer 1 / front  │
│ [Select group]   │            [selected panel] → X   │ World axes · mm   │
│ Scope: 1 panel   │            ↙ Z                    │ X [0] Y [0] Z [0]│
│                  │                                  │ [Set offsets]     │
│                  │   drag one labelled axis         │ [Reset selected]  │
│                  │                                  │ [Reset all manual]│
│                  │ Automatic explosion: retained    │ [Explosion tools] │
├──────────────────┴─────────────────────────────────┴───────────────────┤
│ Inspection positions only · drawings/BOM/source unchanged · [Exit Move] │
└────────────────────────────────────────────────────────────────────────┘
```

The illustrated zero values describe UI defaults, not engineering dimensions. Use X right, Y up, Z rearward, matching the current furniture world axes. Keep axis letters, arrow shapes and focus states in addition to conventional axis colours. Numeric controls are the accessible/precise alternative to dragging.

## State contract

Propose session-local `manualOffsetsByOccurrence: Map<componentId, {xMm,yMm,zMm}>`, plus a transient drag snapshot/preview and active tool. Own it beside the existing viewer state in `FurnitureProjectSession` (or a single extracted viewer session owner), not in the specification or applied manufacturing document. This is proposed state, not a new schema-v1 property.

- Key by exact physical occurrence, never BOM line, variant fingerprint, list index or equal nominal size. A group expands once into an explicit, unique, surviving `componentId[]` at the start of the operation.
- Keep shared selected IDs/active ID as the existing selection authority. Selecting a BOM group can establish several IDs; do not assume every equal blank/variant is selected. For the first single-panel slice, disable Move when selection is ambiguous and offer an exact occurrence chooser.
- Numeric single-panel fields show total manual offsets relative to the automatic display position, with an explicit Set action. Group controls show **Add translation to N selected components**, not ambiguous common absolute values. Mixed existing offsets remain visible per occurrence; adding a group delta preserves relative differences.
- Accept finite values only; validate before preview/commit. Choose documented viewer bounds in the implementation review based on camera/precision constraints; do not borrow machine travel, stock or supplier limits. Invalid input leaves the last valid display unchanged.
- Manual offsets are session-only initially. New/Open clears them. A changed authoritative specification revision clears offsets and any drag snapshot, with a small explanatory status. No offsets are carried automatically to newly generated parts, even if an ID happens to survive.
- They do not dirty the engineering/file snapshot, enter Save/Open schema v1, affect catalogue pins or invalidate a valid manufacturing review by themselves. Existing source-change invalidation still applies.

## Transform composition and explosion preservation

Current scene structure has a drawer transform and a panel-explosion transform enclosing authoritative panel mesh coordinates. Its animation loop writes those transforms every frame. Do not attach a gizmo to those same positions: the animation would overwrite manual input, or manual code would corrupt explosion state.

Add one independent display translation group per physical occurrence beneath the current animated groups, or compute its equivalent once in an explicit display transform resolver. Its contract in current world-aligned translation-only scenes is:

```text
displayed point = authoritative point
                + current drawer display translation
                + current panel explosion translation
                + manual occurrence translation
```

Manual values are world-axis millimetres, converted through the established viewer unit conversion exactly once. Read `viewerGeometry` rather than assuming Three.js units equal mm. If ancestors later rotate, convert the world delta through the inverse parent transform; do not silently reinterpret existing offsets as local panel U/V/T. Faces/edges and grain axes remain physical topology, unrelated to the gizmo/world axes.

Retain automatic explosion amount/mode/opening values while adding manual offsets. Reset selected clears only those manual offsets; Reset all manual clears all manual offsets, with a count. Neither changes automatic explosion or saved drawer positions. Existing Reset Explosion/Reset assembly remains an automatic-explosion action; Reset Drawers remains a drawer-opening action. A separately labelled **Restore assembled inspection** may later combine resets, but must state which display states it resets.

During a manual drag, freeze the selection and active automatic transform frame and suspend orbit/pan to avoid competing pointer handlers. Disable explosion/mode/drawer commands until pointer-up/cancel. A started automatic transition must settle before a drag can begin. Manual offsets survive later explosion/reassembly; they add to it instead of replacing the existing plan. Existing automatic explosion still suspends drawer opening and restores saved drawer values after settling. Show both manual displacement and exploded-view status so the user can explain an apparently separated part.

## Interaction details

| Action | Proposed behavior |
| --- | --- |
| Enter Move | Requires valid model, live renderer and exact physical selection; show labelled gizmo and numeric fields |
| Axis drag | Resolve pointer ray against a stable axis/drag plane; project delta onto selected world axis; show mm offset; capture pointer |
| Pointer-up | Commit only to viewer offset map; retain selection and camera; request demand-render invalidation |
| Escape / pointercancel / focus loss | Roll back to pre-drag offsets; release pointer/orbit locks; no engineering side effects |
| Numeric single edit | Enter values → Set offsets; delta vs total wording explicit; finite validation; no Apply-to-project wording |
| Group edit | Snapshot explicit membership once; preview same world delta for each member; commit once; selection changes cancel/restart |
| Reset selected | Clear selected IDs' manual offsets, including hidden selected components with explicit count; retain automatic motion |
| Reset all manual | Clear entire map, including hidden/unselected occurrences; retain model/camera/automatic motion |
| Fit model / selected | Fit actual displayed bounds including all applicable display offsets; never change engineering envelope/drawing dimensions |
| Exit Move | Hide gizmo, retain session offsets with moved-components status and Reset action; no implicit reset/Apply |
| Renderer failure | Cancel drag, release input locks; disable dragging; numeric session state can be inspected/reset |

Initially offer explicit translate axes only; free screen-plane dragging and snapping are later options requiring distinct accuracy rules. A moved component may intersect another part: viewer motion is an inspection aid, not collision/assembly-fit validation. Keep occluded selection available through tree/BOM. Do not remove existing automatic fit/manual camera behavior or make every numeric edit unexpectedly reset the camera.

## One active WebGL context

Render gizmo and handles as scene objects in the existing `FurnitureCanvas`/R3F scene, with DOM labels/fields if useful. Do not create another Canvas, WebGL preview, renderer or portal that mounts another scene context. Existing `RetainedSurface` continues moving the same canvas into full inspection or linked drawing review. Cancel an in-progress drag before moving its DOM host; keep committed session offsets.

Reuse resource disposal, error boundaries, source-revision remount behavior and demand rendering. Camera framing must include the resulting display bounds. Do not store renderer-observed DOM `data-*` evidence as project authority. Library choice for a gizmo is an implementation decision after inspecting installed Three/R3F capabilities and licences; no new dependency is proposed as already approved.

## Required verification when implemented

1. Single exact occurrence moves by known signed millimetre deltas along each world axis by mouse and numeric entry; independent axes remain unchanged. Mirrored/local-panel frames do not swap identity.
2. Group selection contains only explicitly chosen unique physical IDs; combined manual/automatic offsets are not counted twice. Reset selected/all and cancel restore the exact expected display values.
3. Snapshot source specification/revision, panel geometry/topology, BOM, variant IDs/pins, applied document, all sixteen reference vectors and decoded PDF streams before/after motion. They remain identical; schema-v1 save omits offsets. PDF creation metadata is excluded from equality.
4. Existing Assembly/Individual Panels explosion, reassembly, drawer-opening suspension/restore and parameter-error behavior still pass. Numeric/manual fit uses display bounds, drawings use authoritative coordinates.
5. Drag cancellation, resizing, dialog movement, invalid values, pointer leaving canvas, touch/numeric access and keyboard focus all recover. One active WebGL context remains across Design/BOM/Drawings; no per-panel renderer or leaked listeners/resources.
6. New/Open/source revision change clears manual offsets as specified without discarding unrelated valid manufacturing drafts through tool navigation. Existing file replacement and engineering rebase safeguards still govern source changes.

Implement numeric single movement first, then drag, then groups. Keep this phase separate from construction editing and drawing-engine changes so a viewer-only boundary can be tested directly.


## Implemented Phase 5UX.10A contract — 29 November 2026

The owner visually accepted 9C.1 before this implementation. Its outputs and all earlier drawing fixtures remain protected. Drawing-space utilisation, global paper-mm balloon clearance and Customer presentation improvements are documented future work only.

`FurnitureProjectSession` owns typed `ManualInspectionState` with exact occurrence-keyed `ManualOffsets`. Values are finite millimetres, constrained to ±10,000 on each axis solely for viewer interaction. Decimal entry supports both signs and zero; **Set XYZ offsets** applies total offsets atomically, and invalid/incomplete values preserve the last valid pose. Only one physical panel can be edited at a time. The existing tree, mesh, BOM and exact chooser all use shared selection; ambiguous multi-selection requires choosing one occurrence. Independently moved panels retain their offsets.

Verified axes are X right, Y up, Z rearward in project coordinates. The existing viewer uses 0.001 scene units per mm. `ManualPanel` adds exactly one checked translation beneath the existing drawer and panel-explosion groups. Current ancestors translate only, so these are world axes. Zero is the current automatic presentation base, not necessarily assembled. Entering/closing Move does not alter explosion or drawer settings. Existing animation suspends opening while exploded and restores saved openings after reassembly. The axis marker is visual feedback only, with letters and conventional colours; it cannot be dragged.

Reset selected clears just that occurrence; Reset all manual clears the whole map, including hidden/unselected panels. Reset Explosion and Reset Drawers retain manual offsets. **Reset assembly now explicitly combines manual offsets, explosion and saved drawer openings**; this supersedes the earlier proposed automatic-only interpretation. Camera Reset view and Fit do not clear movement or selection. Fit uses actual visible presentation geometry; hidden panels and the indicator are excluded. Automatic framing retains its established expansion-only envelope until explicit Fit/Reset.

The owner stays mounted across Design/Manufacturing, full BOM, Drawing Review, maximise and Canvas relocation. These preserve manual offsets. Save omits offsets and movement does not alter the engineering dirty key/revision. New/Open replace the session and always start with no offsets, including reopening the same project/source. Source revision changes clear all; missing physical IDs are pruned even if a caller incorrectly retains the revision. Geometry input changes explicitly clear visual state before the new preview, including invalid sources. Authoritative regeneration does not inherit offsets onto new geometry.

Phase 10B must add direct draggable gizmos through the same checked setter, pointer capture and stable world-axis math, transition/selection locks, orbit interaction control, Escape/cancel rollback and cancellation before host/source/selection changes. No group translation, rotation, scaling or permanent repositioning is implemented in 10A. The original proposed group design remains V3, not a current capability. See the report for actual automated, Chrome, geometry/PDF isolation and responsive evidence.

## Implemented Phase 5UX.10B contract — 30 November 2026

[Direct dragging report](5ux10b-draggable-component-inspection.md) supersedes the earlier future-V2 descriptions. Original labelled arrow handles in the existing Canvas now move one exact physical panel with a fixed world ray/plane transaction and the same checked Phase 10A setter. No dependency, displacement store or renderer is added. Actual rendered mesh centres anchor one gizmo, including additive automatic and manual translations. End-on axes are hidden safely; use orbit or numeric input. Direct mouse movement is supported; touch retains camera gestures and numeric movement.

A transaction waits for automatic motion to settle, freezes the automatic frame, captures the exact prior offset and suspends camera/picking. Pointer release commits; Escape/cancel/focus/capture/tool/selection/host/source changes roll back and release locks/listeners. RetainedSurface cancels before Canvas relocation. Completed offsets survive workspace navigation and clear on New/Open/source changes. Collapsing controls now keeps Move active for space; closing/switching tools ends it. Numeric values synchronize with drag; selected/all/assembly resets retain the established distinct scopes. Save, dirty state, engineering revisions, drawings and BOM remain isolated. Explicit group transactions and optional snapping are deferred. See the report and receipt for actual tests and limitations.
