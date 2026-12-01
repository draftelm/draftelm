# Phase 5UX.10B — direct draggable XYZ component inspection

30 November 2026. Visual inspection in the existing retained viewer. The owner has accepted 9C.1 Manufacturing Drawings. This phase adds no permanent positioning, geometry editing, drawing refinement or manufacturing authority. No commit or push is made.

## Baseline and scope

Actual starting HEAD: `32c09eb236f4131c943839f8cf1a9b273f66298f`; the local `origin/main` reference matches. This establishes local references, not independently queried remote hosting state. The only initial working-tree entry was untracked `Deliverables/`; it is preserved. Fresh baseline: **1,220 tests**, TypeScript, ESLint and Webpack production build pass. The pre-change production numeric suite passed **10 groups**, with screenshots at 1590×990, 1440×900, 1024×768 and 390×844. Initial tracked-file hashes and exhaustive generated artifacts are local at `/private/tmp/draftelm-10b/`.

Read the six requested architecture/preservation/handoff documents and audited actual `FurnitureProjectSession`, numeric command, manual/automatic groups, picking, both OrbitControls owners and retained Canvas lifecycle. The original 116-feature ledger and later implemented capabilities retain their owners and access paths.

## Use

Open **Model tools → Move Component**, then select one physical panel in the model, tree, BOM or exact component chooser. Drag one labelled arrow with the primary mouse button. X is red, Y green, Z blue; hover is pale gold and the active axis gold. Release keeps the current offset. **Escape cancels the transaction and restores its exact starting XYZ offset**, including decimals entered numerically. Previously displaced other panels remain untouched.

The floating Move tool can be moved or collapsed; its bounded height and internal scrolling retain Phase 10A’s layout. Other motion tabs retain their existing resize control. Collapsing keeps Move active and reveals the model; expand for numeric fields. Close or switch to another tool to leave Move. The model status and footer identify active Move mode. Clicking physical panels still selects them when no drag is active. Right-drag pan, orbit and zoom remain available between movement transactions. Numeric input remains the precise, keyboard and touch alternative.

## Architecture and dependencies

No dependencies are added. Installed Three.js `TransformControls` was evaluated: its general-purpose object mutation, free-plane/centre handles and stock appearance would need customisation plus a separate command adapter. Instead, original DRAFTELM arrow/letter geometry uses existing Three.js `Raycaster`, `Ray`, `Plane`, `Vector3` and R3F's existing frame loop. Only translation on one explicit axis is offered. This retains a small auditable interaction boundary without another renderer or transform store.

`TranslationGizmo.tsx` owns scene handles and temporary DOM pointer listeners. `inspectionDrag.ts` owns pure ray/plane maths and a single interaction lock per Canvas. `FurnitureProjectSession` still owns the only `ManualInspectionState`. Both numeric entry and pointer movement call `setInspectedOffset`, which calls the existing exact-ID checked `setManualOffset` using a functional state update. A source-revision guard rejects a late rollback from an obsolete Canvas. No mesh position, proxy transform or private gizmo displacement becomes authoritative state.

The previous non-interactive per-panel marker is removed. One scene-root gizmo follows the **actual selected mesh's world centre** every rendered frame. Thus assembled coordinates, animated drawer position, panel explosion and current manual displacement are accounted for once. Labels and arrows scale with camera distance/FOV and canvas height to remain readable. End-on axes are hidden rather than assigned an arbitrary screen direction. Picking targets are wider than visible shafts. Gizmo objects carry no physical component identity and do not enter camera Fit's physical-mesh bounds or engineering measurements. Geometry, textures, materials and listeners are disposed on removal.

## Coordinates, dragging and precision

Source/project axes remain **X positive, Y positive upward, Z positive rearward**. These are the exact Phase 10A world axes; front panels are at negative Z and drawers open in negative Z. The existing “X right” label describes project coordinates, not a promise that positive X projects screen-right from every camera. The retained front camera looks towards positive Z; projection changes with viewing direction. No furniture coordinate reflection, camera mirroring or screen-relative engineering displacement is introduced.

At pointer-down, raycast only the original axis pickers, snapshot the exact occurrence ID and full manual offset, and create a fixed world plane containing that axis. The plane normal is the pointer-ray direction with its axis-parallel component removed. Intersect subsequent camera rays with the same plane, project the difference onto the selected unit world axis, convert once through **0.001 scene units/mm**, and add it to the starting axis value. The other two values remain exactly unchanged.

Axes within approximately 10 degrees of the view ray are unavailable (`abs(dot)>0.985`). Grazing plane rays (`abs(dot)<0.05`), missing intersections and nonfinite values retain the last valid pose. Movement clamps at **±10,000 mm per axis**, then still passes the shared validator. Drag values display to 0.01 mm; this is presentation precision, not snapping, accuracy or manufacturing tolerance. Numeric fields retain arbitrary supported finite decimal precision. Free movement remains the sole drag mode; optional snapping is deferred to avoid silently changing existing positions.

## Camera and lifecycle transactions

Pointer-down is intercepted in the canvas capture phase before OrbitControls or R3F picking. A drag can start only when automatic presentation has settled and there is no other drag. Residual orbit damping is flushed while preserving the camera pose; the lock saves the prior camera enabled state, then disables orbit/pan/zoom input and frame updates. Automatic drawer/explosion animation freezes at its settled frame during dragging. Automatic camera fitting is suspended during pointer previews. No selected occurrence can be changed by a gizmo event.

Window capture listeners deliver movement and release outside the Canvas. Pointer capture is explicitly acquired/released. Completion/cancellation removes temporary move/up/cancel/key/blur/focus/resize/scroll/visibility listeners and mutation/resize observers. A short post-transaction click guard prevents a release click picking a panel under the handle. The pre-existing camera state is restored on all exit paths, including capture failure, context loss and unmount.

| Event | Policy |
| --- | --- |
| Primary pointer release, including outside Canvas | Keep the last valid bounded offset; unlock |
| Escape, pointercancel, lost capture, focus loss, document hidden | Restore exact pre-drag offset; unlock |
| Close/switch tool, selection or visibility change | Cancel before continuing the new action; retain other offsets |
| Collapse controls | Keep Move available; an outside control action first cancels any active drag |
| Orbit/pan/zoom between drags | Retain offsets; use established camera policy |
| Fit/Reset view, window/host resize or scrolling during drag | Cancel; then allow the requested camera/layout action |
| Workspace switch, dialog opening, maximise/restore | Cancel active transaction; retain previously completed offsets |
| Canvas relocation into/out of BOM or Drawing Review | `RetainedSurface` dispatches cancellation before reparenting; committed offsets and the one Canvas survive |
| Automatic motion commands | Outside-control pointer-down cancels first; programmatic presentation-context changes cancel through layout reconciliation |
| Geometry regeneration/component removal | Cancel obsolete transaction; clear/reconcile offsets under the existing source-revision lifecycle; old cleanup cannot resurrect them |
| New/Open dialog | Cancel active drag; replacement remains the existing explicit file action |
| New/Open confirmation | Replace the session; clear all inspection/drag state, including reopening identical geometry |
| Renderer failure/context loss/unmount | Cancel, release capture/listeners/resources and restore the prior controls state |

A shared interaction context includes workspace, drawing surface, model expansion, camera requests, layer visibility and automatic motion inputs. Layout effects cancel stale transactions. Temporary observers additionally protect native dialogs and unexpected DOM-host moves. Offsets survive ordinary navigation; source changes retain Phase 10A's stronger clear-all policy. No viewer state enters schema-v1 Save, dirty fingerprints or engineering revisions.

## Composition, resets and exact selection

The additive render policy is unchanged:

```text
rendered point = assembled physical point
               + current automatic drawer translation
               + current automatic panel-explosion translation
               + one manual occurrence translation
```

The gizmo is an observer of the resulting mesh, never another enclosing transform. Existing ancestors translate without rotation or scale. Pointer deltas are nevertheless explicitly world-space, not panel U/V/thickness axes. Automatic explosion still suspends drawer opening and restores saved openings after reassembly. Numeric movement remains supported during automatic transitions; direct dragging waits for settling.

Reset selected removes only the one exact occurrence's manual offset. Reset all manual clears the map including hidden/unselected panels. Reset Explosion and Reset Drawers preserve manual offsets. **Reset assembly** combines manual, explosion and saved drawer resets. Camera Fit/Reset view does not reset offsets or selection. Zero manual displacement means the current automatic presentation pose.

Only one exact selected physical ID gets a gizmo. Equal names, nominal BOM rows and manufacturing variants do not expand movement scope. Ambiguous grouped selection has no gizmo and numeric entry requires the exact chooser. Group movement is **deferred**: the existing shared selection supports inspection groups, but has no explicit snapshotted movement target transaction with mixed independent offsets and group rollback UI. Independent single-component movement remains available for any number of panels.

## Engineering and drawing protection

No furniture, manufacturing, project-schema or drawing engine source and no drawing fixture is changed. Accepted Manufacturing outputs remain 12 Workshop / 17 Detailed Engineering / 16 reference Custom sheets; Customer CD-001/002/003 are preserved. The full tests protect exact geometry, IDs, BOM quantities, variants, 87 nominal measurements, 26 core relationships, edge/face/grain mappings, pins, reviewed Apply, draft isolation, consent, Undo/Restore and schema-v1 compatibility. The reference source remains 29 panels. `manufacturingReady=false`; unverified hardware remains excluded from approved purchasing.

Actual production pointer operations are compared against source regenerated from downloaded project files and observed mesh world centres. Before/after Save engineering snapshots must be identical, and no manual/gizmo/drag keys may appear. Complete Manufacturing and Customer SVG output and decoded PDF page streams are compared before/after real XYZ dragging. SVG comparison canonicalises attribute order only, preserving every value, text node and child order; PDF timestamps are excluded. Historical regression fixtures are unchanged.

## Verification and evidence

See [evidence and regeneration](ux-5ux10b/README.md) and the final machine receipt for actual results. Exhaustive browser screenshots, raw SVGs, PDFs, source snapshots and early attempts remain local; the repository retains a concise inspected gallery and essential receipts. Production verification routes the completed Webpack HTML/JS/CSS through local Playwright request handling, with installed Chrome and synthetic profiles. No development server or test-only app setter substitutes for real handle drags.

Responsive acceptance covers **1590×990, 1440×900, 1024×768 and 390×844**. Desktop pointer tests exercise both camera movement and collapsed tool layouts. Mobile evidence is viewport emulation and keyboard/numeric movement, **not physical-device testing**. On short phone canvases the numeric overlay can cover much of the model; collapse or reposition it to inspect. Direct touch dragging is deliberately unavailable: touch keeps the existing one-/two-finger camera gestures, and numeric controls provide movement. No touch-device usability claim is made.

## Remaining boundaries and Phase 5D.5

No group translation, optional snapping, rotation, free-plane dragging, permanent positioning, cutting sizes, nesting, drilling, routing, CNC or DWG/DXF is implemented. End-on axes require orbit or numeric movement; a selected component may intersect other panels because this is visual inspection, not collision or assembly-fit validation. Very large offsets can move a part outside the current view; explicit Fit remains available. Physical touch, assistive technology and manufacturer workflows still need human validation.

Deferred drawing work remains better sheet utilisation/largest suitable conventional scales, global balloon clearance and later Customer presentation refinements. None is implemented here. This viewer phase can hand off to **Phase 5D.5 manufacturing dimension intelligence**, whose verified nominal→finished→cutting semantics still require actual construction/material/process evidence and competent engineering review. A working gizmo supplies no manufacturing dimensions or release authority.

## Final verification receipt

All final browser scopes use production build **`kcF9Dek4PzPgdf6Sa27zB`**, Chrome **158.0.8127.37**. TypeScript, ESLint (**zero warnings**) and production Webpack pass. The full automated suite passes **1,245 tests**, including **25 new ray/axis/transaction tests**, with zero failures, cancellations or skips. Fresh baseline was 1,220.

| Production Chrome scope | Passed groups | Local captures |
| --- | ---: | ---: |
| Real pointer/lifecycle/responsive/linked/original workspace | 25 | 44 |
| Real-drag complete Manufacturing/Customer SVG and PDF isolation | 1 | 0 |
| Preserved numeric inspection and session workflows | 13 | 32 |
| Preserved inspector, Apply/consent/drafts/pins/project and drawing workflows | 35 | 125 |
| **Total** | **74** | **201** |

All four receipts report **zero page, console and network errors**. Every captured application has **one active WebGL context**. All **193** frozen application/build inputs still match; **97** protected domain/drawing/project/fixture files are unchanged. Of 2701 initial tracked files, 2687 retain exact bytes, 14 have intentional edits, and none are missing. The original feature ledger and historical evidence are unchanged. No commit or push occurred.

Canvas CSS rectangles before/after opening Move (after the Save banner is present):

| Window | Closed | Move open | Reduction |
| --- | --- | --- | --- |
| 1590 × 990 | 1000.00 × 643.08 | 1000.00 × 643.08 | 0 px |
| 1440 × 900 | 850.00 × 553.08 | 850.00 × 553.08 | 0 px |
| 1024 × 768 | 502.00 × 385.08 | 502.00 × 385.08 | 0 px |
| 390 × 844 | 376.00 × 291.70 | 376.00 × 291.70 | 0 px |

The **15-image repository gallery** was inspected at useful size: selected/active XYZ, independent offsets and numeric synchronization, orbit/zoom, Escape rollback, selected/assembly resets, BOM/Drawings linked models and 1024px/390px layouts. Additional local captures cover pointer release outside Canvas, all cancellation paths, panning, end-on axes, all resets, automatic composition and original workspace. Full generated evidence remains local. The phone numeric overlay can cover the model; collapse/reposition it. No physical-device or assistive-technology validation is claimed.

Earlier local attempts distinguish a real collapsed-height CSS defect (fixed) from harness corrections: renderer readiness under concurrent load, waiting for cancellation before pointer-up, native lost-capture delivery, actual damped camera alignment, scrolling the original Canvas into view, and restoring the same exact selection for Custom output comparison. None was resolved by changing an engineering value or regression fixture. The final pointer core and output suites are separate passing reports; their source/build identity is identical.

[Machine receipt](ux-5ux10b/validation.json) · [engineering and output equality](ux-5ux10b/engineering-isolation.json) · [source integrity](ux-5ux10b/source-integrity.json) · [inspected gallery](ux-5ux10b/index.html).
