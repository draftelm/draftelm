# Phase 5UX.7C.2 — model and manufacturing workflow corrections

Status: complete and verified locally on 27 November 2026. Changes remain uncommitted; nothing was pushed.

## Starting evidence and scope

Inspected the actual clean repository at `08e9876` (Phase 5UX.7C), the seven requested architecture/workflow documents, the React owners, styles, drawing package adapters, draft commands and camera controls. The starting validation passed 1,075 tests, TypeScript, lint, Webpack production build and the 19-group modal check. Captured 40 untouched screenshots at 1590×990, 1440×900, 1024×768 and 390×844 before implementation: [before evidence](ux-5ux7c2/before/verification.json).

This phase changes presentation, camera policy and navigation. It does not change engineering generation, manufacturing calculations, catalogue serialization, project schema or SVG/PDF generation.

## Model-first layout and camera

The desktop quick dock starts collapsed at 42px. Tabs open its existing data; Open dock, keyboard/pointer resizing, Maximise dock and Open full inspection remain available. On phones the dock stays a compact task bar and opens full inspection for detailed work. Parts tree and inspector can be collapsed independently; Maximise model and Restore layout provide one-click access. The workspace remains constrained by the browser viewport, with internal scroll surfaces.

Root cause of tools shrinkage: Model Tools was a flex child below the canvas. Opening its 260px height directly removed 260px from the reference desktop canvas. It is now an absolutely positioned, non-modal overlay inside the existing canvas host. Explosion and Drawers are separate compact tabs. The header supports pointer dragging and keyboard arrows (Shift for larger steps, Home to reanchor). Internal scrolling, keyboard resizing, collapse and Escape remain available. Viewer-only warnings remain in concise disclosures; busy/invalid warnings remain visible.

Root cause of small initial furniture: the old fit used a diagonal sphere and a hypothetical full movement envelope rather than the displayed closed chest. The unified viewer now projects actual box corners in the camera basis. Initial fit uses visible, closed geometry. Automatic framing expands for existing display movement without repeatedly contracting on reassembly. Manual orbit/pan/zoom stops automatic reframing. Fit model, Fit selected panel and Reset view are explicit. Resize preserves visible angle, orbit target and relative zoom; residual damping is discarded without moving the visible pose. The original route retains its existing camera policy.

The original Canvas and selection owner remain mounted. Retained surfaces move the same model DOM into inspection/drawing dialogs. Model tools and linked inspection do not create another Canvas or project store.

## Exact selected-panel drawings

The defect is package-dependent. In the untouched reference Custom package the Drawer 1 bottom already opened individual property map MP-001. Workshop intentionally omits those manufacturing maps. The old resolver searched only `manufacturingComponentId`, missed the supported nominal-part viewport references, then silently chose the first sheet, GA-001.

The new presentation resolver first checks an actual individual manufacturing map, then a `panel-face` viewport referencing the exact physical occurrence. It rejects assembly-only references and stale engineering revisions. For the reference Drawer 1 bottom, Custom uses MP-001 and Workshop uses CP-002, whose actual references include all four drawer bottoms. A banner identifies the requested occurrence and explains that a shared nominal part drawing does not establish interchangeable manufacturing specifications.

If the selected package has no matching part sheet, Drawing Review displays an unavailable explanation. The user may choose another package or explicitly open General Assembly; the code does not invent a sheet, automatically change the package or silently fall back. Export is disabled in this unresolved destination state.

## Return context and shared state

Root cause of returning to Inspect: closing Drawing Review called `selectTask("inspect")`. Drawing visibility is now independent of the invoking workspace. Closing it restores the underlying Design, Manufacturing or Inspect view. The existing editor records its technical surface and invoking control before opening drawing review; an Advanced origin is suspended, then restored, rather than replaced by Basic. Explicit issue navigation remains a navigation action.

The existing selected occurrence, editor category, selected role, physical edge, face, Basic/Advanced draft and review consent stay in their original mounted form. Only UI return metadata is new. No project data or domain selection store is duplicated. A changed source, scope or draft still invalidates consent through the existing safeguards.

## Draft → Review → Apply → Save

The original Drawer 1 bottom workflow did stage provisional edging correctly and could commit a valid review. Its review action was below the visible inspector (1590px baseline action Y=1421.5). The defect was discoverability, rather than an absent Apply command.

A sticky contextual action surface now states Applied specification, Draft change — not applied, or Applied to project · Not yet saved to file. Review changes opens an accessible review dialog in Basic. Advanced uses a review step within its existing large settings dialog. Both show exact fields, physical edge, human-readable scope, before/after, conflicts and catalogue/source status. Basic Apply stays in the fixed dialog footer beside Done, including on a phone; Advanced review has a sticky action row. The screenshot review prompted this correction because the initial mobile review placed Apply below the fold. Apply to project requires explicit confirmation of the current review. Disabled actions explain the reason. Picking a product only stages a proposal.

Basic still uses `reviewPanelFields` / `applyReviewedPanelFields` and preserves unselected fields and occurrence exceptions. Advanced still uses `reviewPanelPropertyEdit` / `applyReviewedPanelPropertyEdit`; its UI now requires review even for a single occurrence. Other dirty-target replacement, Undo/Restore, fingerprints and source checks remain in their original owners.

Save project remains a separate schema-v1 download. Its existing dirty comparison supplies the read-only file status to the editor. Download success means the browser initiated the download; it cannot prove where the user retained the file. Restored file status and optional draft recovery keep their existing semantics.

## Technical information and accessibility

Audited component rendering of JSON, fingerprints and revisions. Canonical identities and serialization remain unchanged. Existing compact summaries, structured records and optional copyable technical references remain in BOM, Schedule, Issues and Drawings. The drawer tool's exact assembly ID is behind a disclosure. Camera/selection instrumentation is DOM data, not visible customer text. Unknown, provisional and unverified statuses remain visible.

Reuses the existing native `dialog` primitive, labelled titles, focus containment, safe Escape/Done and focus restoration. The Basic review dialog retains its draft and valid consent when closed. Tools remain non-modal and allow real model interaction. On phones, full inspection uses sequential table/model views, drawing navigation can be toggled, and the manufacturing editor scrolls internally. Desktop pane-collapse flags do not alter the phone grid. A mobile draft exposed an existing absolute-positioning leak from visually hidden group descriptions: their viewport containing block extended document height to 988px in an 844px window. Positioning the editor contains those descriptions within its own scroll surface, without removing their accessible descriptions.

## Validation and screenshots

TypeScript, lint (zero warnings), all 1,084 automated tests and the Webpack production build pass. Nine new tests cover actual drawing-part references, honest unavailable/stale destinations, projected camera fit and immutable motion/selection bounds. No engineering snapshots were updated.

The new production Chrome acceptance passed 15 groups with 43 after screenshots and zero page, console or network errors. It verifies the fixed footer action is visible on mobile and Advanced actions remain in the viewport, in addition to guarded consent. The baseline contains 40 screenshots of the same ten task states at the same four sizes. [Visual comparison gallery](ux-5ux7c2/index.html) · [after measurements](ux-5ux7c2/after/verification.json).

All **99 production Chrome check groups** passed: the existing 84 plus 15 new groups. The final Webpack build BGZFcfdw00B6dAyLow6uS was used for all 43 unified modal/refinement/new-acceptance groups. The 56 existing legacy engineering/workflow groups passed earlier in this phase; subsequent changes were confined to unified camera/layout and review-action presentation. Each available build ID is retained in the machine report.

| Chrome suite | Passed groups |
| --- | ---: |
| Furniture workspaces | 14 |
| Project recovery | 8 |
| Guided manufacturing | 8 |
| Compact manufacturing | 6 |
| All-group manufacturing | 6 |
| Intelligent schedule | 6 |
| Drawing packages | 8 |
| Modal workspace | 19 |
| Drawing/model refinement | 9 |
| Model/workflow corrections | 15 |
| **Total** | **99** |

[Machine verification](5ux7c2-verification.json) contains source/build identity, measurements, suite results, workflow outcomes and preserved invariants. Individual reports and TypeScript/lint/test/build logs are retained in [validation artifacts](ux-5ux7c2/validation/). Core acceptance has zero page, console and network errors; modal/refinement also report zero page/console errors. Final unified verification retained one active WebGL context through repeated open/close cycles.

Measured CSS pixels (canvas width × height):

| Window | Before, tools closed | Before, tools open | After, closed and open | Tools size reduction after |
| --- | --- | --- | --- | --- |
| 1590×990 | 994×536.61 | 994×276.61 | 1038×686.61 | 0px |
| 1440×900 | 844×446.61 | 844×194.14 | 888×596.61 | 0px |
| 1024×768 | 528×298.61 | 528×117.17 | 547×448.61 | 0px |
| 390×844 | 376×343.44 | 376×132.69 | 376×332.30 | 0px |

Opening tools preserves the entire canvas rectangle and camera, not just height. Desktop gains 150px of canvas height with the default collapsed dock. The mobile toolbar includes explicit Fit/Reset controls; its closed canvas is slightly shorter than baseline, but opening tools removes no space. Mobile manufacturing uses a constrained sequential model/editor layout, with Maximise model and Expand editor for focused work.

The Review changes action moved from baseline Y=1421.5 (outside a 990px window) to Y=182.09 at 1590×990. On the phone it is visible at Y=629.78. The Basic review footer keeps Apply next to Done after reading and confirming scope; opening and closing review/drawing surfaces preserves valid consent until a substantive edit invalidates it.

All four sizes exercise real provisional 1mm edging on Drawer 1 bottom, exact E3/v-min, four-bottom scope, explicit Apply, other-edge/other-occurrence preservation, version-1 provisional pins, applied-unsaved status, Save/Open and applied Schedule values. Real browser picking and full-table synchronization are also exercised by the existing modal suite.

The post-Apply individual drawing shows E3 assigned with provisional 1mm nominal treatment. The edited Detailed Engineering package actually generates 20 sheets and exports 20 PDF pages, with the same preview retained during export. This is an edited project, not the unchanged 15-sheet reference. The unchanged reference still retains Workshop 11 / Detailed Engineering 15 / Custom 16, all original 16 SVG strings and PDF decoded vector/text content streams. PDF creation metadata is not asserted byte-identical.

Screenshot entry points:

| Task | Desktop at user's scale | Mobile |
| --- | --- | --- |
| Initial model | [Before](ux-5ux7c2/before/1590-initial-fit.png) / [After](ux-5ux7c2/after/1590-initial-fit.png) | [After](ux-5ux7c2/after/390-initial-fit.png) |
| Tools over the same canvas | [Closed](ux-5ux7c2/after/1590-tools-closed.png) / [Open](ux-5ux7c2/after/1590-tools-open.png) | [Open](ux-5ux7c2/after/390-tools-open.png) |
| Full inspection | [BOM](ux-5ux7c2/after/1590-full-bom.png) | [BOM](ux-5ux7c2/after/390-full-bom.png) |
| Edge draft | [Drawer 1 bottom](ux-5ux7c2/after/1590-edging-draft.png) | [Draft](ux-5ux7c2/after/390-edging-draft.png) |
| Review and Apply | [Fixed footer](ux-5ux7c2/after/1590-review-apply.png) | [Fixed footer](ux-5ux7c2/after/390-review-apply.png) |
| Exact requested drawing | [Workshop CP-002](ux-5ux7c2/after/1590-panel-drawing.png) | [CP-002](ux-5ux7c2/after/390-panel-drawing.png) |
| Return and unsaved status | [Manufacturing](ux-5ux7c2/after/1590-return-manufacturing.png) / [Applied](ux-5ux7c2/after/1590-applied-unsaved.png) | [Applied](ux-5ux7c2/after/390-applied-unsaved.png) |
| Advanced and unsupported destinations | [Advanced review](ux-5ux7c2/after/1590-advanced-review.png) / [Unavailable sheet](ux-5ux7c2/after/1590-unsupported-panel-destination.png) | — |
| Applied specification reaches drawing | [MP-001](ux-5ux7c2/after/1590-applied-manufacturing-drawing.png) / [20-page draft PDF](ux-5ux7c2/after/applied-manufacturing.pdf) | — |

Supporting current-build captures: [Schedule](ux-5ux7c2/supporting/full-schedule.png), [Issues](ux-5ux7c2/supporting/issues.png), [product authoring](ux-5ux7c2/supporting/material-selection.png), [Advanced settings](ux-5ux7c2/supporting/advanced-technical.png), [mobile inspection](ux-5ux7c2/supporting/mobile-full-inspection.png).

Inspected actual screenshots at each requested viewport, including readable source/status information, containment, framing, overlay tools, review actions, exact sheet choice and mobile sequential views. Inspection led to the fixed Apply footer and the mobile scroll correction; passing automated checks alone was not treated as visual sign-off.

## Preserved engineering boundaries

No edits to `src/furniture`, `src/manufacturing`, `src/drawings` or `src/project`. Preserve 29 physical panels, 87 nominal measurements, 26 functional relationships, original geometry/BOM derivation, manufacturing variant identity, edge/face/grain maps, versioned pins, reviewed Apply, project schema v1 and source/drawing revisions. Manufacturing readiness remains false; unverified hardware remains excluded from approved purchasing. No allowances, finished-size verification, new hardware rules, CNC, DWG, DXF or supplier APIs added.

## Files

Presentation: `FurniturePreview`, `FurnitureCanvas`, `ModelToolsPanel`, `ExplosionControls`, `DrawerControls`, `UnifiedInspectionDock`, `PanelManufacturingEditor`, `PanelPropertyForm`, `GuidedPanelSetup`, `ProjectFileControls`, `DrawingPanel` and their layout styles.

New UI helpers: `ModelFirstCameraControls`, `modelFraming`, `ManufacturingWorkflowBar`, `panelDrawingDestination`. Regression coverage: `tests/modelWorkspaceCorrections.test.ts`, `scripts/check-model-workflow-corrections.mjs`; prior modal/refinement scripts updated for the intentionally collapsed default, tool tabs and new button names.

## Remaining limits

Nominal grouped part drawings are not verified machining drawings. A package without a referenced part sheet cannot fulfil an exact manufacturing drawing request. Motion remains demonstration-only, catalogue products can remain provisional, and the project is not manufacturing-ready. Automatic fit retains an expanded movement envelope until explicit Fit model/Reset view, avoiding camera bounce during reassembly. UI layout/tool position is session-only and does not extend schema v1.


## Repeating verification and next improvements

Run `npx tsc --noEmit --pretty false`, `npm run lint`, `npm test` and `npm run build -- --webpack`. Production Chrome scripts serve finished build artifacts through local Playwright routing; do not rebuild `.next` while they run. Set `DRAFTELM_PLAYWRIGHT_MODULE` to the existing Playwright installation, then run the ten `scripts/check-*.mjs` suites listed above (new suite: `scripts/check-model-workflow-corrections.mjs`). Historical SVG/PDF comparison artifacts under `/private/tmp` must be available for the older suites. No UI framework or runtime dependency was added.

Recommended follow-ups are physical touch-device and assistive-technology testing, and optional persistence of view layout/tool positions separately from the unchanged project schema. Mobile validation here uses production Chrome viewport emulation. No manufacturing verification or approval is implied by this UI phase.
