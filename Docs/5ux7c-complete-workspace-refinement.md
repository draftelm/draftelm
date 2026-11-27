# Phase 5UX.7C — Professional workspace and vector drawing viewer

The original furniture workspace and `/furniture?workspace=unified` remain available. This phase refines the existing application, using original DRAFTELM styling and the same engineering owners. No competitor code, branding or assets are used. No commits, pushes or reference snapshot updates are performed.

## Actual starting state and safety

The repository contained the complete uncommitted Phase 5UX.7B.2 changes on commit `5451973`. Those changes were preserved and extended. Before application edits, the source, tests, scripts and Docs were archived at `/private/tmp/draftelm-7c-before-source/source.tar`; the existing uncommitted diff and status were also retained there. No reset, checkout, amendment or blanket replacement was used.

Fresh untouched validation passed **1,068 tests**, standalone TypeScript, lint and a Webpack production build. The existing **19-group modal production acceptance** passed before edits. The earlier 75-group result is retained as historical evidence; it is not substituted for a fresh run. **44 before screenshots** record the eleven requested views at 1590 × 990, 1440 × 900, 1024 × 768 and 390 × 844. Measurements use actual SVG screen transforms and clipping rectangles, rather than the nominal size of a white SVG element.

The audit covered the seven requested workflow/architecture documents, the applied/draft/project owners, DrawingPanel and the SVG/PDF boundary, retained native dialogs, the single Canvas, CameraControls, actual scene transforms and motion controls, inspector layout and existing production scripts. No applicable project/ancestor AGENTS.md was found.

## Layout decisions

Drawing Review uses a viewport-sized native dialog with compact fixed header/footer and independently scrolling navigation. Package choices, ordered sheets, settings, source traceability and review links share a collapsible, keyboard/pointer-resizable left navigation area. Long review information no longer reserves fixed-height strips underneath the sheet.

The actual vector sheet occupies the main work area. A compact linked model starts at 200px when explicitly shown; it can expand, resize, compact or hide. On intermediate widths, navigation collapses automatically unless the customer explicitly opens it. This leaves roughly two-thirds to three-quarters of the working width for drawing interaction with the compact model. On phones, drawing/navigation/model are deliberate sequential views with a stable close/done area. The selected sheet and current project are retained when changing pane sizes.

Everyday manufacturing decisions precede the larger physical diagram in the narrow right inspector. Current nominal model dimensions remain visible. A direct physical-face/edge/scope control focuses the original diagram. Group navigation is collapsible; Basic/Advanced, board/edge/good-face/grain/finish decisions, exact scope, review and Apply remain the original controls and state. Company libraries, source diagnostics and local-only tools remain in their dedicated dialogs.

The original workspace retains its component-group buttons beside Basic/Advanced in the original row. Moving those legacy buttons to a second row was rejected during browser verification because it pushed the physical diagram below the 1280 × 900 first view. Collapsible group navigation is specific to the unified inspector.

Full-size phone review also caught a crowded Manufacturing task label and an irrelevant Expand linked model action in an already sequential full-model view. Phone task tabs fill the available row and use compact readable spacing, with an explicit text-containment browser assertion. A Chrome diagnostic measured the formerly shrinking group at 312px with only 60px for its 76px label; the corrected group is 378px with 77px for that label. The model-size toggle is desktop-only; Return to drawing, Hide 3D model and Done remain available on phones.

## Vector zoom and pan

`DrawingViewport` renders the existing `SheetPreview` SVG with a screen-only parent transform. A memoized vector child avoids replotting the sheet for viewer-only changes. No bitmap replacement or alternate engineering drawing is created.

- Zoom in/out, Fit page, Fit width, 100% and Reset view operate on the actual vector drawing.
- **100% means 96 CSS pixels per inch of paper**, or 96 / 25.4 CSS pixels per sheet millimetre. This is display semantics, not physical monitor calibration, engineering projection scale or PDF print scale.
- Manual zoom is bounded to **25–400%**. Automatic fitting may go below 25% when necessary to contain a large sheet on a small screen.
- Wheel/trackpad zoom anchors near the pointer. Horizontal trackpad motion or Shift + wheel pans. List/settings scrolling is outside the viewport listener and does not zoom the drawing.
- Pointer drag uses capture/release, grab/grabbing cursors and disabled text selection. Arrow keys pan; Shift increases travel. +/− zoom, F fits page, W fits width, 0 selects 100%, R/Home reset.
- Pan is bounded to keep the paper reachable. Fit page resets pan. Manual resize preserves the centre paper point where bounds permit; automatic fits recalculate for the actual container.
- Every actual sheet or drawing-document revision change resets to Fit page. Closing/reopening the retained dialog alone preserves its viewer state. Invalid/stale source still withholds the preview through the existing generator/validation guard.

View state is neither supplied to `generateDrawingDocument`/`plotSheet` nor included in schema-v1 project snapshots. Profile/title-block edits retain their existing meaning and still regenerate a new captured document. Previous/next, sheet order/title, actual package counts, issue-to-sheet and guarded issue-to-panel actions remain intact. PDF export still captures one current document and rejects stale in-flight output.

## Model Tools and camera architecture

`ModelToolsPanel` is a labelled **non-modal dock inside the one live model section**. It travels with that section when Full Inspection or Drawing Review adopts the model. It creates no native dialog, backdrop, new selection store or WebGL renderer.

The original ExplosionControls and DrawerControls still call the original session callbacks. Assembly/individual-panel explosion, Reset Explosion, selected-drawer sliders, demo travel, Reset Drawers, suspension rules and limitations remain available. The panel scrolls independently, resizes, collapses and closes without resetting movement. Orbit, pan, zoom and picking continue on the live canvas while tools are open. Main workspace expansion and linked-model width controls provide more model area.

Camera resizing compensates for the new viewport aspect ratio by scaling distance around the existing orbit target, preserving orbit direction, pan target and relative zoom. Hidden/zero-sized surfaces are ignored. An explicit Reset view retains its existing fitting behavior; source/bounds replacement keeps its existing reset policy. Furniture geometry, physical coordinates and motion rules are not changed.

Model Tools' scroll body establishes a local positioning container. Without it, the drawer slider's absolutely positioned screen-reader label used `BODY` as its containing block and increased document height to **897px in a 768px tablet viewport**, even though the visible panels fitted. A Chrome DOM diagnostic confirmed the containing block changed to the tools body and document height returned to **768px**, with the label and drawer control retained. Collapsed tools also use their actual header height so wrapped controls remain reachable in a compact linked viewer.

Read-only DOM observations of the actual camera and Three.js group translations provide browser evidence, following the existing rendered-selection observation. They are never read by the engineering model, Apply, persistence or domain selection. Single-Canvas adoption still uses the original retained surface mechanism.

## Accessibility and focus

Drawing Review keeps the existing native `dialog` top layer, labelled heading/description, initial Close focus, Tab/Shift+Tab containment, inert background, Escape and focus restoration. Its children stay mounted. Closing does not Apply or discard project-owned drafts; provisional product fields remain retained on Cancel. Existing destructive replacement confirmations remain in place.

Navigation/model/tools separators have labels, orientation, values, pointer capture and keyboard resizing. The SVG region has a visible focus outline and keyboard view controls. Model Tools is a labelled complementary region without a backdrop or focus trap; Escape within it closes only the tools, returns focus to their toolbar button and leaves Drawing Review open when applicable.

Issue-to-editor focus waits for the requested Basic controls to be committed before marking the navigation intent handled. The earlier two-animation-frame assumption could focus before React had rendered a conditional grain control under load. Intent/source/revision validation and all draft/scope guards remain unchanged.

## Inspection and customer-facing text

The large BOM/Schedule/Issues dialogs, original ten-field dataset, actual role/group membership, quantities, sticky headers, filters and exact occurrence selection are retained. The normal Schedule description uses its human occurrence label; physical/source IDs remain available through copyable identity details. No group is treated as manufacturing interchangeability evidence.

The audit preserves structured manufacturing-variant/source records and exact-copy actions. Normal sheet-choice labels omit internal engine sheet keys. Design/Manufacturing source identifiers remain behind relevant engineering/traceability disclosures. SVG data attributes, React keys, complete canonical fingerprints, versioned definitions and engineering identities are preserved. Existing technical references in unchanged engineering output are retained; printed SVG/PDF text is not rewritten in this UI phase.

The original `manufacturing-variant:{"definition":…}` wall came from `TechnicalReference` passing a prefixed canonical string to the generic `TechnicalPayload` display, whose old fallback printed it verbatim. The 5UX.7B.2 fix is retained: a short presentation checksum, exact-copy action and expandable structured source records. This phase also moves Full Inspection's occurrence/BOM keys behind those copyable details and replaces Schedule's normal raw occurrence path with its human label. Internal fingerprints remain byte-for-byte engineering authority.

## Components changed in this phase

Compared with the archived uncommitted 5UX.7B.2 source, the implementation changes these files:

| Area | Files and responsibility |
| --- | --- |
| Vector viewer | `DrawingViewport.tsx`, `drawingView.ts`, `drawing-viewer.css`: actual SVG transforms, bounds, accessible controls, pan and sizing |
| Drawing workspace | `DrawingReviewWorkspace.tsx`, `DrawingPanel.tsx`: retained dialog, linked-model resizing/sequencing, navigation and disclosures |
| Model | `ModelToolsPanel.tsx`, `model-tools.css`, `cameraFraming.ts`, `FurnitureCanvas.tsx`, `SceneTransforms.tsx`: non-modal controls, resize-aware framing and read-only rendered observations |
| Workspace/inspector | `FurniturePreview.tsx`, `PanelManufacturingEditor.tsx`, `GuidedPanelSetup.tsx`, `FullInspection.tsx`, `unified-workspace.css`: expansion, focused daily decisions, preserved original layout and human labels |
| Shared dialog | `WorkspaceDialog.tsx`, `workspace-dialog.css`: class extension for Drawing Review and removal of superseded drawing-layout rules |
| Verification | `drawingViewer.test.ts`, `check-workspace-refinement.mjs`, `check-modal-workspace.mjs`: seven pure presentation tests, new interaction/visual checks and updated assertions for the non-modal tools |

Component paths are under `src/components/drawings`, `src/components/furniture` or `src/components/presentation`; checks are under `scripts` and tests under `tests`. Earlier uncommitted product-selector, source-formatting and Schedule changes are preserved rather than claimed as newly implemented here. No dependency was added.

## Verification and visual measurements

The finished source passed **1,075 tests**, standalone **TypeScript**, **ESLint** and the **Webpack production build**. **84 production Chrome check groups** passed against build `1uBEuAt7hsftFWepZHN5H`: 9 refinement groups, 19 modal groups and 56 existing workflow groups. Chrome 158.0.8127.37 used the actual finished production artifacts with local request interception, not the development server. There were no page errors or console errors in the final refinement/modal runs; repeated adoption retained one active WebGL context.

[Machine-readable phase verification](5ux7c-verification.json) · [Per-suite reports and logs](ux-5ux7c/verification/) · [Original SVG/PDF parity](ux-5ux7c/verification/original-output-parity.json).

The seven new pure tests exercise page/width fitting, pointer anchors, manual bounds/auto-fit, reachable paper, resize immutability and model aspect framing. Browser checks additionally verify actual SVG DOM retention, pointer and keyboard motion, settings-panel scroll isolation, sheet resets, unchanged captured source/PDF, actual Three.js translations, tools resize/collapse/Escape, linked camera direction/relative zoom, exact BOM selection, focus/drafts/Apply, catalogue versions, schema-v1 recovery and stale-export cancellation. No viewport, original geometry or parity threshold was weakened.

### Actual useful vector-paper area

These are visible paper pixels, not empty viewport/card area. Values are rounded for readability; full geometry is in the [comparison record](ux-5ux7c/verification/drawing-area-comparison.json).

| CSS viewport | State | Before visible paper | After visible paper | Area increase |
| --- | --- | --- | --- | --- |
| 1590 × 990 | fit-page | 573 × 406 px · 232,528 px² | 871 × 616 px · 536,597 px² | 2.31× |
| 1590 × 990 | linked-compact | 573 × 406 px · 232,528 px² | 871 × 616 px · 536,597 px² | 2.31× |
| 1440 × 900 | fit-page | 446 × 316 px · 140,764 px² | 744 × 526 px · 391,254 px² | 2.78× |
| 1440 × 900 | linked-compact | 418 × 296 px · 123,483 px² | 744 × 526 px · 391,254 px² | 3.17× |
| 1024 × 768 | fit-page | 231 × 164 px · 37,803 px² | 557 × 394 px · 219,523 px² | 5.81× |
| 1024 × 768 | linked-compact | 178 × 126 px · 22,451 px² | 557 × 394 px · 219,523 px² | 9.78× |
| 390 × 844 | fit-page | 342 × 147 px · 50,100 px² | 298 × 211 px · 62,796 px² | 1.25× |

With the compact linked model, drawing-stage working-width fractions are 1590px: **68.3%**; 1440px: **64.9%**; 1024px: **72.4%**. The expanded model deliberately trades drawing width for model area. Phones use sequential views.

The old mobile paper extended underneath the footer. Its original baseline JSON measures the stage intersection (an upper bound); the comparison corrects that using the full-width footer border in the unchanged baseline PNG. The footer boundary is measured at 780px, with ±1px raster precision. The new Fit-page image shows the whole sheet and reachable actions.

### Visual review and rejected attempts

**44 matched before/after task pairs** cover all eleven requested views at the four sizes. Two additional final functional captures show Fit page and actual vector pan. [Open the full-resolution screenshot index](ux-5ux7c/README.md); [contact sheets](ux-5ux7c/review/) show all sizes together. The [Issues](ux-5ux7c/modal/issues.png), [Advanced editor](ux-5ux7c/modal/advanced-technical.png) and [searchable recorded-product selector](ux-5ux7c/modal/material-catalogue.png) are additional current-build captures. Empty-catalogue product-entry images are deliberately matched to the same baseline task.

Visual inspection checked real sheet size, readable title-block controls, intended cropping during zoom/pan, model framing, light backgrounds, reachable headers/footers, internal scrolling and mobile sequencing. Rejected layouts exposed a stale intrinsic Canvas width, a nested 168px scope field, the extra legacy group row and the tablet screen-reader-label overflow. Those were repaired rather than accepting tiny fields or document scroll. Issue focus was hardened to wait for committed controls. Pane assertions wait for the real React/ResizeObserver layout and retain the same viewport bounds. A loaded concurrent software-Chrome run timed out during Canvas measurement; the final camera run starts alone, and heavy unit work finishes before final Chrome batches. The unchanged thresholds remain in the acceptance scripts.

The checks use the existing external Playwright installation through `DRAFTELM_PLAYWRIGHT_MODULE`; no application testing/UI dependency was added. Immutable local reference inputs remain `/private/tmp/draftelm-5ux-baseline-sheets.json` and the previously accepted reference PDF. Their hashes and decoded output comparisons are retained with the evidence. Original test snapshots are untouched.


## Engineering safeguards

The reference remains **29 physical panels / 87 nominal component measurements / 26 functional relationships**. No domain files under `src/furniture`, `src/manufacturing`, `src/drawings` or `src/project` are modified. BOM/variant calculations, physical face/edge mappings, catalogue pins, source/drawing revisions, retained drafts, reviewed Apply/conflict guards and full schema-v1 Save/Open remain authoritative.

All documents remain Preliminary/Draft. `manufacturingReady=false`; unverified hardware stays excluded from approved purchasing. No CNC, DWG/DXF, manufacturing allowance, cutting/finished-size calculation, new fitting/machining rule, supplier integration or catalogue approval authority is added.

## Remaining limitations

Viewer/layout and visual movement state remain session-only, outside project schema v1. Direct two-finger touchscreen pinch is not added; touch drag and on-screen zoom controls are available, and trackpad wheel/pinch events use the wheel handler. Native Chrome production behavior is verified; Safari/Firefox and a full assistive-technology audit are not claimed. The occurrence table is not virtualised. Workshop-user performance testing and sheet-geometry picking remain separate follow-ups.

Prioritise workshop-user sessions and real-device/browser/screen-reader checks next, then direct touch pinch and durable viewer preferences if those sessions justify them. Engineering release, hardware verification and manufacturing calculations remain separate work.
