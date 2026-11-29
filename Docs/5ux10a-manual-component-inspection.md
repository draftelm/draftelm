# Phase 5UX.10A — manual XYZ component inspection

29 November 2026. Numeric single-panel visual inspection in the existing viewer. The product owner has **visually accepted Phase 9C.1**. This phase preserves that drawing output and implements no deferred drawing refinements, permanent placement, direct draggable gizmo or new manufacturing authority. Nothing was committed or pushed.

## Starting point and viewer audit

Actual HEAD is `4aa4da7`; the inherited working tree already contains uncommitted 9C.1 corrections, tests, scripts and evidence. Initial status and SHA-256 hashes of **2,669 existing files** were retained locally before implementation. No reset, discard, history rewrite or automatic commit/push occurred. The actual fresh baseline passed **1,195 tests**, TypeScript, lint and production Webpack build. A first TypeScript command raced the concurrent build's `.next/types` regeneration; the sequential rerun passed. Chrome's sandboxed launch was unavailable; the approved local execution outside the sandbox ran the production harness successfully.

The requested ten documents and actual Three/R3F owners were reviewed:

| Concern | Existing authority and resulting decision |
| --- | --- |
| Geometry, BOM, dimensions, revision | `generateFurniture` and the furniture/manufacturing domain remain authoritative; `createPreviewModel` converts existing globally positioned panels into scene boxes |
| Shared physical selection | `FurnitureProjectSession` owns selected exact IDs/active ID; mesh, tree, BOM and existing navigation call the same `onSelect` |
| Render meshes | `PanelObject` owns each box/edge presentation; it raycasts the physical component ID, not its name or manufacturing variant |
| Scene graph | `SceneTransforms` animates drawer translation and nested `ExplodablePanel` translation; global panel coordinates already include their assembly pose |
| Automatic explosion/drawers | Existing `advanceVisualFrame` alone writes automatic nodes and suspends opening during explosion; manual movement must use another group |
| Visibility/camera | Role visibility remains presentation-only. Professional camera uses current display bounds, expansion-only automatic framing, explicit Fit/Reset and manual orbit/pan/zoom |
| Canvas/navigation | One retained `FurnitureCanvas` is moved by `RetainedSurface` into full inspection or linked Drawing Review. Session state belongs above that relocation |
| Save/Open | Existing capture/dirty fingerprint/parser owns strict schema v1; manual state must be absent from both capture and the engineering change key |

The correct temporary-transform boundary is therefore a **per-occurrence child group below the existing animated groups and above the authoritative-coordinate mesh**. No second geometry store, Canvas, renderer or project authority was created.

## Working manual functions and selection

In either workspace, open **Model tools → Move Component**. It is a compact, movable, non-modal overlay inside the existing canvas host. Opening it does not allocate a grid row or reduce the canvas rectangle. Tabs, panel positioning/collapse/resize, Escape/close and existing motion tools remain available. On narrow hosts the body scrolls internally; collapse/close makes the entire model available.

Choose one physical panel using model picking, the assembly tree, a BOM occurrence, an existing exact navigation action or the tool's exact chooser. Chooser values are physical IDs; labels include the source assembly, component name and left/right/internal-front/rear distinction. Equal names and equal manufacturing variants do not share displacement. A grouped selection has no implicit movement target: it explains the ambiguity and disables numeric movement until one exact panel is chosen. No new multi-selection command was added.

The fields show that occurrence's **total** manual X/Y/Z displacement in mm. Enter signed decimal values, including zero, then use **Set XYZ offsets** or Enter. Each axis accepts finite values from **−10,000 through +10,000 mm**. This 10 m bound is an original visual interaction/precision limit, not machine travel, stock size or furniture clearance. Empty/incomplete/invalid input, hex, NaN, infinity, overflow and out-of-bound values leave the last valid display unchanged and produce a readable error. The same setter validates finite bounded values and exact membership for future gizmos. Values are not cabinet dimensions.

The tool reports the number of independently displaced panels and reset completion. The model keeps a visible inspection count when tools close. X is red, Y green, Z blue, with readable labels and matching letters in the scene; colour is supplementary. A selected-panel axis marker follows the displayed component and remains aligned with the project axes as the camera orbits. It is rendered in the same scene; its labels are small disposed canvas textures, not another WebGL context. **It cannot be dragged.**

## State ownership, axes and transform composition

`FurnitureProjectSession` owns typed `ManualInspectionState` / `ManualOffsets`, keyed by exact physical occurrence ID. `manualInspection.ts` contains parsing, checked assignment, source/identity reconciliation and the scene-unit conversion. `ManualPanel` owns only the render group; it does not write furniture coordinates or cache copied engineering geometry.

Verified project convention: **X right, Y up, Z rearward**. Fronts are at negative Z and drawers open along negative Z. These are world/project axes, not camera-relative directions or panel U/V/thickness axes. The established conversion is **0.001 scene units per mm**, applied once to the manual group.

```text
rendered point = authoritative assembled point
               + current automatic drawer translation
               + current automatic panel-explosion translation
               + manual occurrence translation
```

Current ancestors translate without rotation/scale, so child manual translation preserves the world axes. If a later scene introduces rotated/scaled parents, Phase 10B must explicitly convert world deltas through the parent transform; it must not reinterpret stored values as local panel axes.

Safe additive composition retains explosion mode/amount and saved drawer positions on entering/leaving Move. Zero manual offset means the current automatic base pose, which may be exploded or open. Explosion and opening themselves continue to follow the existing mutually exclusive animation policy: opening closes for explosion, remains suspended, then restores the saved opening after reassembly. The animation loop never writes manual groups. Changing numeric offsets during automatic animation is supported because the groups have independent owners. No drag/orbit locks are needed until direct dragging is implemented.

## Reset and session lifecycle

| Action | Result |
| --- | --- |
| Reset selected component | Remove only that exact occurrence's manual offset; other panels, automatic motion, selection and camera remain |
| Reset all manual offsets | Clear all manual offsets, including hidden/unselected panels; retain automatic settings, selection and camera |
| Reset Explosion | Reset automatic explosion only; manual offsets and saved drawer targets remain |
| Reset Drawers | Clear saved demo openings only; manual offsets remain |
| Reset assembly | Explicitly combine manual-offset, explosion and saved drawer-opening resets; no selection/camera reset |
| Fit model / Fit selected | Use actual visible displayed panel geometry, including manual/automatic movement; axis markers and hidden panels do not contribute |
| Reset view | Reset camera frame/direction, retaining movement and selection |
| Manual orbit/pan/zoom | Keep all offsets; preserve established automatic/manual camera policy |
| Close/collapse Move; select another panel | Retain offsets; another exact component reveals its own values |
| Design/Manufacturing; BOM open/close; Drawing Review; linked model; maximise/restore; Canvas relocation | Retain committed offsets in the mounted session and keep one active Canvas |
| Save project | Existing schema-v1 snapshot; offsets omitted and no engineering dirty/revision change from movement |
| Open project / New project | Replace session and clear offsets, including reopening identical project/source identity |
| Geometry/source revision change | Clear all offsets before presenting new source geometry; do not inherit even surviving IDs |
| Missing/changed physical IDs with unchanged revision | Prune unavailable IDs defensively; never remap by name, size or variant |
| Invalid geometry inputs | Explicit input lifecycle clears visual offsets; preview continues to obey existing validation withholding |

Professional Fit includes a union with currently rendered box bounds during transitions. Automatic framing retains its established expansion-only envelope until explicit Fit/Reset, preventing reassembly bounce. Manual camera mode does not refit merely because offsets change. The original workspace retains its existing envelope camera policy; Reset view additionally contains visible displaced geometry. Neither camera path modifies authoritative geometry.

## Engineering, drawing and file protection

No source in **`src/furniture`, `src/manufacturing`, `src/project` or `src/drawings`** was modified relative to the inherited 9C.1 tree. Existing regression fixtures, prior tests and historical evidence were not rewritten. This deliberately preserves the uncommitted accepted drawing corrections as the baseline, rather than comparing them to older HEAD output.

Tests snapshot complete generated results, preview/source panels, applied manufacturing records, topology/variant resolution, BOM, project content fingerprint and schema-v1 serialization. They compare these after independent signed displacement, motion composition and camera-bound calculation. They regenerate Custom/Workshop/Detailed drawings and Customer output from the same authoritative inputs before/after movement, then compare full documents, plotted entities and **decoded PDF page content streams**. PDF creation metadata is excluded from equality; screenshots and page counts alone are not the proof. The same-session browser comparison canonicalises **SVG attribute order only**, retaining exact attribute values, child order and text. React can reorder `fill`/`transform` attributes when reusing a GA text node; parsed content and every PDF stream remain identical. Separately, fresh final-build captures compare **exact raw SVG strings** and all decoded package PDF streams with the fresh pre-10A accepted 9C.1 baseline. No fixture or engineering-value normalisation is used.

Reference invariants remain **29 physical panels, 87 nominal measurements and 26 core functional relationships**. Reference packages remain **12 Workshop / 17 Detailed Engineering / 16 Custom sheets**, with three Customer Drawing types. Exact selected-panel drawing navigation still resolves the same physical occurrence and restores its invoking context. Viewer movement cannot enter orthographics, printed scale, overall dimensions, sections/details, deterministic exploded drawings, drawing revision or PDF content.

Component dimensions, physical IDs, BOM quantities, variants, grain/faces/edges, immutable catalogue pins, applied specifications, hardware/issue definitions, review/Apply/draft scope/consent, Undo/Restore and engineering revision retain their existing owners. `manufacturingReady=false`; unverified hardware remains excluded from approved purchasing. No cutting sizes, nesting, CNC, DXF/DWG, machining or permanent transforms were added.

## Verification and evidence

The final receipt and selected visual evidence are retained under [ux-5ux10a](ux-5ux10a/README.md). Full generated evidence remains local under `/private/tmp/draftelm-10a`.

| Check | Result |
| --- | --- |
| Fresh baseline | 1,195 tests; TypeScript, lint and production Webpack pass; six production Chrome drawing baseline groups pass |
| Automated final | **1,220 passed**, zero failures/cancellations/skips; **25 new** deterministic tests |
| TypeScript / ESLint / production Webpack | **PASS**, zero lint warnings; build `63iuFzj1D_a7sNOM-19_T` |
| Production Chrome inspection suites | **13 groups passed**: responsive/lifecycle 10, motion/original workspace 2, complete SVG/PDF isolation 1; 32 local captures |
| Preserved broad production workflows | **35 groups passed**, 125 local captures, on the same final build |
| Source and fixture isolation | 97 protected inherited files unchanged; no initial file removed |

Chrome **158.0.8127.37** passes **48 final groups / 157 local captures**, with **zero page, console and network errors**. All four receipts use build `63iuFzj1D_a7sNOM-19_T`; all **191 frozen application inputs** still match. Baseline Chrome build `V0VZpHR2ySJ-gvpEcNlsL` is separately identified. The final audit records **2,656 of 2,669 initial files unchanged, 13 intentional existing-file edits, none missing**, 97 protected domain/drawing/project/fixture files unchanged and the original 116-entry feature ledger unchanged. Fifteen representative screenshots (about 3 MiB) are retained in the repository; the full generated material remains local.

Measured canvas CSS dimensions **after the initial schema-v1 Save banner is visible**, with Model Tools closed and then Move open:

| Window | Closed | Move open | Reduction |
| --- | --- | --- | --- |
| 1590 × 990 | 1000 × 643.08 | 1000 × 643.08 | 0 px |
| 1440 × 900 | 850 × 553.08 | 850 × 553.08 | 0 px |
| 1024 × 768 | 502 × 385.08 | 502 × 385.08 | 0 px |
| 390 × 844 | 376 × 291.70 | 376 × 291.70 | 0 px |

[Final machine receipt](ux-5ux10a/validation.json) · [engineering hash comparison](ux-5ux10a/engineering-isolation.json) · [accepted 9C.1 exact output parity](ux-5ux10a/accepted-9c1-parity.json) · [source integrity](ux-5ux10a/source-integrity.json).

New automated tests cover independent signed XYZ and zero, exact-ID assignment across matching variants, invalid numeric/setter inputs, selected/all reset representation, selection/session reconciliation, removed identities, real Three group composition, existing explosion/opening suspend/restore, visible/selected Fit bounds and engineering/file/drawing/PDF isolation for reference plus representative three-/five-drawer configurations.

| Requested coverage | Evidence boundary |
| --- | --- |
| A–G independent/signed XYZ, axes, exact identity, multiple offsets, zero and invalid input | New numeric/identity tests; Chrome exact millimetre-to-world-position comparisons against regenerated downloaded source |
| H–I selected/all reset | Immutable offset tests and real controls, independent panels, retained camera/selection and hidden-layer reset |
| J–K explosion/drawer interaction | Real Three hierarchy tests plus both automatic modes, opening suspension/restoration and separate/combined reset in Chrome |
| L camera interaction | Presentation-bound tests; real orbit/zoom/Fit selected/Fit model/Reset view/maximise and unchanged offsets |
| M shared selection | Canvas raycast, tree, BOM occurrence and exact chooser; ambiguous existing groups cannot move implicitly |
| N–O workspace/linked navigation | Design/Manufacturing, full BOM and Drawing Review retained Canvas; numeric edits in linked model |
| P–Q Save/Open/New | Actual schema-v1 downloads, clean dirty status after movement, no offset keys, identical-source Open and New clearing |
| R regeneration/removed IDs | Revision/identity reconciliation tests plus changed dimensions and removed fourth drawer in Chrome |
| S–U revision/geometry/BOM/measurements/relationships | Whole source, applied/topology/variant and project fingerprint snapshots; unchanged original domain suites |
| V–W Customer and accepted Manufacturing outputs | Full generated documents/plot/PDF stream tests for 3/4/5 drawers; actual browser output comparison and fresh 9C.1 raw SVG/PDF parity |
| X one active WebGL context | Instrumented active-context count through all retained-surface workflows, across all four emulated sizes |

Production Chrome uses the actual built Webpack HTML/JS/CSS routed locally through Playwright, not a development server. It checks real mesh world positions against regeneration from downloaded authoritative specification, not just requested DOM offset values. It exercises exact shared selection, numeric entry and keyboard focus, all reset families, automatic motion, orbit/zoom/Fit, layers/maximise, retained BOM/linked-model navigation, Save/Open/New/source changes, package output isolation and active WebGL count. The existing broad suite checks preserved seven-category/Advanced/review/consent/draft/Customer/Manufacturing workflows.

Early harness attempts (Canvas readiness after replacement, floating-point assertion spelling, native disclosure/settings navigation and raw SVG attribute order) are retained locally. The final receipts distinguish these harness corrections from application behaviour.

Responsive windows: **1590×990, 1440×900, 1024×768 and 390×844**. Canvas rectangles are measured before/after opening Move; the body scrolls within the overlay on small hosts. Horizontal overflow and one active context are checked. Captures include assembled reference, controls, side/front/top movement, both signs, multiple independently displaced panels, selected/all resets, camera orbit, BOM, linked model, non-default configuration and desktop/mobile layouts. These are **Chrome viewport emulation**, not physical touch-device or assistive-technology testing.

## Deferred drawing feedback and Phase 10B readiness

The owner requests intelligent use of drawing space through the largest suitable conventional scale for actual geometry/drawer count, accounting for annotations, balloons, tables and reserved zones while retaining readability, truthful printed scale and orthographic alignment. A future global balloon policy should provide slightly greater outline clearance in physical paper mm, consider the view perimeter, avoid annotation/unrelated-geometry overlaps and crossing leaders, and preserve exact item identity across relevant assembly drawings. Customer presentation improvements remain deferred. These are recorded in the [roadmap](next-development-roadmap.md) and [drawing policy](standards/draftelm-drawing-presentation-policy.md), with **no renderer or fixture implementation in 10A**.

The numeric foundation is suitable for **Phase 5UX.10B direct draggable world-axis gizmos**. Reuse the checked session setter, exact shared selection, world-mm conversion and independent manual group. Required next work: stable ray/axis or drag-plane math, pointer capture, settling/freeze of automatic motion during drag, temporary orbit/pan lock, commit and preview separation, Escape/pointercancel/focus-loss rollback, source/selection/Canvas-host-change cancellation, touch/keyboard tests and continued one-context/engineering isolation. Explicit group translation remains a later V3 contract.

Known limits: one panel edited at a time; no drag, rotation, scaling, snapping, collision solver, permanent transform or saved inspection layout. Offsets can visually intersect other parts and do not establish assembly fit. Small overlays scroll and can cover much of a narrow live-model host; collapse/close and Maximise model remain available. Automatic camera expansion persists until explicit Fit/Reset. Licensed drawing standards assessment, physical print/manufacturer acceptance and Phase 5D.5 production-size engineering remain separate unresolved work.
