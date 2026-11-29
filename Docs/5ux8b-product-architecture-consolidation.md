# Phase 5UX.8B — product architecture consolidation

Documentation and audit only · 28 November 2026 · proposed architecture, not implemented.

## Decision and deliverables

Keep the manufacturer-first light CAD workspace and reorganise its entry points around **Design, BOM, Sheet Nester and Drawings**. Within Design, assembly selection belongs on the left, the single live model in the centre, and the selected component's requirements on the right. Move existing controls; preserve engineering behavior and every usable feature.

The owner-supplied ChippyMate/Mozaik preferences are interaction principles only. These wireframes are original, based on DRAFTELM's own state and workflows. No competitor interface, asset, code or licensed product was inspected or copied.

| Deliverable | Purpose |
| --- | --- |
| [Feature preservation matrix](feature-preservation-matrix.md) | Current locations/steps, owners/dependencies, proposed destinations and visibility for the whole user-facing surface |
| [Drawing product architecture](drawing-product-architecture.md) | Customer/Manufacturing distinction and reuse of existing output |
| [Drawing standard register](standards/drawing-standard-register.md) | Edition evidence, licensed-source verification gaps and original assessment plan |
| [Manual component inspection](manual-component-inspection-plan.md) | Future viewer-only XYZ translation, explicit selection and reset behavior |
| [Sheet Nester architecture](sheet-nester-architecture.md) | Future board grouping, verified cutting gates, layout validation and exports |
| [Next development roadmap](next-development-roadmap.md) | Small implementation slices, dependencies and acceptance criteria |
| [Live audit evidence](ux-5ux8b/README.md) | Fresh screenshots, runtime text, build identity, limitations and reproduction |

## Actual repository baseline

`HEAD = 0af93f1` (`Complete DRAFTELM Phase 5UX.8A technical reference presentation`). The initial working tree was clean; there was no uncommitted work to discard. The earlier 8A completion narrative describes its then-uncommitted work; the present Git history shows that work has since been committed. There is no project-level `AGENTS.md`; the one found inside the installed Next dependency does not govern these documentation additions.

Existing `.next/BUILD_ID = 4aA6GdTNWitILiLmYpDxC`, matching the recorded 8A production build. Current source, milestone documents, domain modules, tests and interactive runtime were inspected. A fresh `npm test` run passed **1,098 / 1,098**, with no failed/skipped/cancelled tests; see [test log](ux-5ux8b/validation/tests.log). No source rebuild was needed for this documentation task. Previous TypeScript/lint/build/browser assertions remain historical 8A evidence, not newly executed checks.

Chrome runs the existing production HTML, JavaScript, CSS and fonts with local request routing, using the same offline method as earlier repository browser scripts. This is a live hydrated application audit, not an audit of a deployed service. Screenshots are new captures of current behavior, separate from the proposed text wireframes. The [audit report](ux-5ux8b/live/audit.json) records build/browser identity, package counts, vector-preview hashes, dimensions, WebGL observations and errors. No personal browser profile or local saved project was used.

Older [product inventory](product-feature-inventory.md) and [architecture roadmap](drawing-architecture-roadmap.md) contain useful history but predate later Save/Open, purpose packages and unified dialogs. Their statements that project files or checked-in browser scripts are absent are superseded by current source. In particular:

- Save/Open schema v1 exists, including optional pending-panel recovery. It is explicit file download/import, not cloud persistence or autosave.
- Workshop, Detailed Engineering and Custom are implemented package recipes. They differ from the older Workshop/Engineering rendering profiles.
- The light workspace is switchable at runtime and via `?workspace=unified`; the original workspace remains reachable. Preserve that route until an explicit migration is accepted.
- Customer drawing categories, arbitrary manual XYZ movement and visual sheet nesting do **not** exist yet. Mark all three as future work.
- The home page still hosts a separate mechanical-part questionnaire, confidence/validation/recommendation display and an inactive Generate 3D action. It is not connected to furniture generation. Other home navigation and sign-in controls are placeholders.

## What the audit found

| Finding | Evidence | Consequence |
| --- | --- | --- |
| A large shared model already works | Main light workspace, exact 29-panel tree, linked model inside inspection/drawing dialogs | Retain the canvas and camera, not a second preview per workspace |
| Selection is spread across equivalent entry points | Tree, raycast model, manufacturing group/role/occurrence selector, BOM rows, issue links | Make shared physical selection primary; keep search/filter alternatives contextual |
| Requirement editing takes several navigation steps | Manufacturing → group disclosure → role → occurrence → Basic task/disclosure; Advanced opens a larger dialog | Put the selected component's direct property actions in one right inspector |
| Advanced is currently a whole editor mode | `mode` plus retained Advanced dialog, shared keyed panel drafts | Expose field-specific detail actions; preserve different Apply semantics until explicitly reconciled |
| Inspection exists in several sizes | Collapsed/resizable dock, full inspection, legacy nominal BOM, grouped schedule | Give BOM a first-class workspace; retain compact dock and all table data |
| Drawings are already a capable review workspace | Package/sheet navigation, pan/zoom/fit, linked 3D, PDF, source/coverage checks | Reuse it and add an audience boundary in a deliberate drawing implementation phase |
| Technical IDs still dominate some secondary surfaces | Full inspection identities, source dialogs, advanced records and nested drawing diagnostics | Keep exact references one action away; show readable names in everyday flows |
| Missing/provisional data is correctly explicit | Empty board picker, nominal sizes, warnings, hardware purchase exclusion | Simplification must retain actionable uncertainty and blocking status |

These are expert audit findings, not measured usability results. Frequency estimates in the matrix are hypotheses for manufacturer walkthroughs; no usage telemetry or customer study was supplied.

## Original unified workspace wireframe

```text
┌ DRAFTELM  Chest of drawers  [New] [Open] [Save project]  Revision / Unsaved ┐
│ [▣ Design]  [≡ BOM]  [▤ Sheet Nester]  [▧ Drawings]        Issues (count) │
├──────────────────┬───────────────────────────────────┬───────────────────┤
│ CONSTRUCTION     │ [Fit] [View] [Layers] [Explode]     │ SELECTED COMPONENT│
│ W [900] H [850]   │                                   │ Drawer 1 / front  │
│ D [500] Drawers[4]│         Large live 3D model       │ Nominal L × W × T │
│                  │                                   │ Applied / Draft   │
│ ASSEMBLY         │             selected panel        │ Board     [Edit]  │
│ ▾ Carcass        │                                   │ Edges     [Edit]  │
│ ▾ Drawer 1       │                                   │ Faces     [Edit]  │
│   Front ← active │                                   │ Grain     [Edit]  │
│   Box parts      │                                   │ Finish    [Edit]  │
│ ...              │                                   │ [Technical refs]  │
│ [Find component] │                                   │ [Review changes]  │
├──────────────────┴───────────────────────────────────┴───────────────────┤
│ Preliminary · not manufacturing-ready    Pending drafts   [Open BOM dock]│
└─────────────────────────────────────────────────────────────────────────┘
```

Icon shapes above are schematic suggestions, not finished assets. Every command has a visible label and accessible name. Use original SVG icons if implemented; icons supplement words and do not encode approval or hidden behavior. A workspace button changes the task surface; it does not regenerate geometry, Apply drafts, reset selection or change output scope.

### Main top toolbar

Keep project name, New, Open, Save project, file revision and unsaved status stable. Place the four workspaces in one row below or beside these controls according to width. A compact **Project** action opens save recovery options and legacy local tools. **Libraries** opens the existing company/project catalogue from a property or project context. **Issues** opens filtered inspection. Do not add a new top-level Manufacturing mode: Design already includes construction and component requirements.

Retain a clear distinction between engineering revision, applied-manufacturing fingerprint, human drawing revision label, saved-file revision and customer review status. They have different meanings; display a concise summary with a direct source-details action.

### Left construction and assembly panel

Show the four current design inputs directly in Design. Below them show the assembly tree with readable drawer/role labels and exact occurrences. Use one natural hierarchy; flatten redundant single-role wrappers where useful without changing membership. Keep search as a future usability addition, not an existing feature claim. Geometry errors are visible here and keep preview/BOM/export withheld according to current rules. Visibility belongs to a direct viewport Layers action; the engineering specification is unchanged by hiding a layer.

Broader engineering configuration supported by the source schema is not a complete editable UI today. Future construction detail editing needs its own validation phase; moving controls must not pretend arbitrary cabinet construction already exists.

### Right contextual inspector

Selecting an exact component shows nominal dimensions, applied material/pin, face/grain/edge/finish summaries and relevant issues. One direct action opens each property editor, with related advanced fields beside that property. The existing face/edge diagram stays interactive; the compact orientation summary stays read-only. Exact seven-reference traceability and local-frame information remain accessible with their original values and clipboard behavior.

```text
┌ Selected: Drawer 1 / Separate front       [Locate] ┐
│ Physical occurrence · quantity 1                  │
│ Nominal 896 × 209.25 × 18 mm · not cutting sizes  │
│ Applied board: demo-sheet / provisional           │
│ [Board] [Edges] [Faces] [Grain] [Finish]            │
├ Edge: physical E1 / displayed Left ────────────────┤
│ [Face A] [Face B] [Rotate diagram]                 │
│       panel face diagram with four edge targets   │
│ Treatment [not specified] [Choose product]         │
│ [Edge process & evidence details]                 │
│ Scope: this panel (1) [Choose exact occurrences]   │
│ Changed fields: E1 treatment                      │
│ [Undo draft] [Restore applied] [Review changes]    │
│ [Technical references] [View manufacturing sheet] │
└───────────────────────────────────────────────────┘
```

**Basic and Advanced are capabilities, not separate engineering stores.** Initially preserve the existing Advanced dialog and its all-editable-fields Apply, while adding contextual detail shortcuts. A later editor phase can replace its mode switch only after making field scope explicit and proving equivalence. Basic applies selected proposal fields to a validated role scope; Advanced may copy unknown values across an explicit wider scope. Never silently change one command into the other. Keep scope count, exact membership, differences, review confirmation and stale/conflict blockers visible at Apply.

The illustrative 896 × 209.25 × 18 values above are the observed selected reference front's nominal dimensions, not approved blanks. None of the wireframes grants manufacturing approval.

### Responsive behavior

At wide desktop sizes, keep both contextual side panels and the central viewport visible, with independent pane scrolling. At laptop/tablet widths, allow one side pane to be temporarily hidden or opened as a focused surface; retain its state and the same model host. At phone widths, offer direct Model / Component task switching plus a Parts launcher rather than compressing three columns. BOM uses a table/model switch; Drawings uses pages/viewport and an optional linked model. Keep all four workspace entry points labelled and reachable, Review/Apply scope visible in the current task, and a clear route back. These are proposed behaviors, subject to the roadmap's responsive acceptance checks.

### Dedicated workspaces

- **BOM:** reuse full inspection with occurrence table, schedule and issues views, persistent selection, search/group/role filters, hardware allowances and exact identities. Keep the compact dock for quick inspection. Preserve grouped nominal BOM selection separately from verified-property variant grouping.
- **Sheet Nester:** future board groups on left, 2D sheet canvas centrally, selected-part/constraint inspector on right. Before Phase 5D.5 verification, show eligibility gaps and explicitly synthetic demonstrations only; production layout/export disabled.
- **Drawings:** reuse current sheet navigation and vector viewport. Add Customer and Manufacturing as primary categories in a later engine phase; keep Workshop/Detailed Engineering/Custom under Manufacturing. Advanced layout/profile configuration becomes a direct action, with all current settings preserved.

## Restrained semantic colour

Use a warm near-white background, white surfaces, charcoal text, subtle separators and one muted accent per function. Suggested tokens are original design candidates, subject to contrast testing: Design blue `#245B87`, component requirements teal `#166D67`, BOM slate `#485C70`, Drawings violet `#66528B`, Sheet Nester ochre `#7A601A`. Tint a workspace icon/active underline, not the entire canvas or every button. Requirements teal appears within Design rather than adding a competing navigation tab.

Reserve amber for unresolved/provisional status, red for a blocking error and a strong outline plus label for selection. Do not use a green tick to imply readiness. Keep existing model role colours for carcass/box/front/back separate from workspace semantics; labels and a legend explain them. Grain arrows, patterned lines and text remain readable in grayscale. Verify text contrast, focused borders and selected states before implementation sign-off.

## State and reusable components

Paths below are under `src/`; they are inspected existing ownership, not a proposed rewrite.

| State / authority | Existing owner | Reuse / boundary |
| --- | --- | --- |
| Furniture identity/specification/inputs; exact selection; layers; drawer/explosion/camera requests | `components/furniture/FurniturePreview.tsx` → `FurnitureProjectSession` | Keep session mounted while relocating surfaces; engine derives model/BOM once |
| Nominal geometry, assembly hierarchy, original BOM, engineering revision | `furniture/engine.ts`, `bom.ts`, `revision.ts`, validation modules | Only authority for geometric changes; UI must never recalculate panel sizes |
| Applied properties, catalogue, synthetic restore, panel face/rotation, draft snapshot map, drawing settings | `PanelManufacturingEditor.tsx` | Preserve `ManufacturingProjectHandle.snapshot/openArea`, navigation proofs and source-change review |
| Shared per-panel draft, history, selected physical edge, advanced scope, guided recovery | keyed `PanelPropertyForm.tsx`; guided fields/scope/review in `GuidedPanelSetup.tsx` | Avoid remounting when navigating or showing detail; retain current recovery/consent rules |
| Physical face/edge identity and orientation | `manufacturing/topology.ts`, `panelView.ts` | Derive display labels from stable physical keys; never infer from screen position |
| Variants/stock blank groups, review proof and schedule projection | `manufacturing/variants.ts`, `reviewIssues.ts`, `schedule.ts`, `schedulePresentation.ts` | Derived views, not alternative property stores or cutting authority |
| File download/import, dirty status and replacement confirmation | `ProjectFileControls.tsx`, `project/projectFile.ts` | Strict schema v1, regenerated bindings, no autosave or approval upgrade |
| Drawing document + selection/export/viewport state | `DrawingPanel.tsx`, `DrawingViewport.tsx`, `drawings/generate.ts` | Settings remain with manufacturing owner; source validation precedes PDF |
| Live WebGL scene, animated display transforms and camera | `FurnitureCanvas.tsx`, `SceneTransforms.tsx`, `ModelFirstCameraControls.tsx`, framing modules | One active context; do not put transforms in furniture specification |
| Existing secondary surfaces | `WorkspaceDialog`, `RetainedSurface`, `WorkspaceTabs`, `UnifiedPartsTree`, `UnifiedInspector`, `FullInspection`, `ManufacturingSchedule`, `DrawingReviewWorkspace` | Reuse keyboard/focus, retained DOM and table/view behavior; audit focus return when moving launchers |
| Requirement widgets | `PanelFaceDiagram`, `PhysicalReferences`, `ManufacturingProductChooser`, `CataloguePresetPicker`, `ManufacturingWorkflowBar` | Reuse exact reference copy, immutable pins, staged choices and explicit review |
| Older home questionnaire | `state/ProjectContext.tsx`, `sessionManager.ts`, `Hero`, `DesignChat`, `EngineeringBlueprint` | Separate prototype state; do not rename it as the furniture store or imply integration |

Navigation state should remain local presentation state. If moving state upward becomes necessary, do that as a separate tested step before moving the corresponding controls. Do not create two owners to support a clean-looking layout. Existing `RetainedSurface` transfers a retained element; replacing it with duplicate renderers would violate the single-context and draft-retention contracts.

## Non-negotiable preservation and limits

Preserve source parametrics, physical identities, reference **29 panels / 87 nominal component measurements / 26 core functional relationships**, BOM/variant identities, edge/face mappings, catalogue pins, draft recovery, reviewed Apply/scope safeguards, schema v1, vector/PDF output and revision protection. These counts describe the reference fixture, not every drawer count, nor the coverage included in every configured package. Workshop can intentionally omit relationships without deleting their underlying data.

Keep `manufacturingReady=false`, all preliminary status, and approved purchasing quantity zero for unverified hardware. No new approval authority, cutting dimensions, tolerances, supplier stock, machine parameters, account service or BS 8888 conformity is established. The current drawing engine has nominal CP/CL dimensions and maps for requirements; that is insufficient for production nesting.

The [roadmap](next-development-roadmap.md) sequences reversible shell/layout changes first, contextual editing second, viewer-only movement separately, then licensed drawing verification and a deliberate audience engine phase. Phase **5D.5** verified cutting dimensions and process/stock evidence gate production nesting. No application source, test fixtures or package dependencies are changed by this phase; no commit or push is authorised here.

## Audit completion evidence

The seven requested documents contain six original low-fidelity wireframes and a **116-row feature inventory**. Fresh live evidence includes **21 screenshots**, all sixteen Custom vector-preview hashes and a sixteen-page draft PDF; observed reference packages are 11 Workshop / 15 Detailed Engineering / 16 Custom. All captured furniture surfaces retain one active WebGL context; the final capture report records no page, console or network errors. All **1,098 tests** pass. The [documentation integrity report](ux-5ux8b/validation/documentation-audit.json) checks local links, artifact presence and unchanged hashes for all **844 pre-existing tracked files**. No source or existing document was modified, and nothing was committed or pushed.
