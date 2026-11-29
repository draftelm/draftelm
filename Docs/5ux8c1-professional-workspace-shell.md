# Phase 5UX.8C.1 — professional workspace shell

Implementation and verification report · 28 November 2026. Changes remain local and uncommitted; nothing was pushed.

## Actual starting state

The repository was at `0af93f1` (completed Phase 5UX.8A). The Phase 5UX.8B documents, capture helper and evidence were present as **untracked work**, rather than a committed milestone. Their 116 inventory entries, six wireframes and 21 screenshots were reviewed alongside current source and the older unified-workspace architecture. No applicable project `AGENTS.md` was found.

[Initial Git status](ux-5ux8c1/validation/initial-git-status.txt) and [900 initial file hashes](ux-5ux8c1/validation/initial-file-hashes.json) include tracked files and the pre-existing 8B work. The only 8B file intentionally updated is the requested feature-preservation matrix; its original inventory is retained and implementation evidence is appended. Other 8B documents and artifacts are preserved.

The actual untouched automated baseline was **1,098 passing tests**, recorded in [baseline log](ux-5ux8c1/validation/baseline-tests.log). Before screenshots and exact drawing references were captured from existing production build `4aA6GdTNWitILiLmYpDxC` before rebuilding. The audit helper from 8B had six pre-existing CommonJS import-style lint errors. A narrow ESLint rule now permits CommonJS imports in `Docs/**/audit-*.cjs`; the helper itself was preserved and all other lint rules still apply.

## Implemented shell

The professional light shell is now the default `/furniture` view. `/furniture?workspace=unified` remains supported; `/furniture?workspace=legacy` explicitly selects the original view, and `NEXT_PUBLIC_DRAFTELM_UNIFIED_WORKSPACE=0` provides a default-off compatibility switch. Explicit URL choice takes precedence. Project tools → Use original workspace and the original view's Try light workspace switch presentation within the same project session.

The stable application bar contains project identity, real New/Open/Save commands, file revision/unsaved status and the original Save options & recovery surface. Icons are original small SVG line drawings, paired with labels/accessibility names. There is no new global Undo/Redo command. Per-panel Undo draft change and Restore applied values retain their existing owners and meanings.

A single navigation row exposes **Design**, **Manufacturing**, **BOM** and **Drawings**. Manufacturing remains a top-level entry as explicitly requested for 8C.1, superseding the earlier 8B suggestion to consolidate it into Design. Design/Manufacturing are keyboard-operated workspace tabs. BOM and Drawings are clearly labelled dialog launchers (`aria-haspopup=dialog`), because they open the existing spacious inspection/review dialogs and return to their invoking workspace. There is no new Inspect mode button or duplicated global navigation strip.

**Project tools** contains the existing company/project library, source/revision details, legacy local saves/examples and original-workspace switch. These commands open existing functional surfaces. The native disclosure closes with Escape or an outside pointer action; dialog focus returns to a stable toolbar trigger. The old duplicate library/local launchers at the bottom of the unified inspector were relocated here.

The model toolbar groups Parts/Inspector visibility, Layers, the existing non-modal Model Tools, Fit model, Reset view and Maximise model/Restore layout. It stays outside the canvas's sizing area; floating Model Tools remain absolutely positioned inside their existing host. Opening, moving or resizing Model Tools does not change canvas dimensions or camera pose. Within spacious dialogs, main-workspace pane/maximise controls are omitted because those dialogs have their own linked-model controls.

## Left construction and right context

All four construction inputs are directly visible in a compact two-column grid. Notes/reference reset use one optional disclosure. The four role-layer toggles moved from the nested construction disclosure to a direct Layers surface beside the model. Their existing visibility state and automatic reveal on physical selection remain unchanged.

The assembly tree keeps exact occurrence buttons and actual engine-derived memberships. Redundant single-role wrappers are flattened for fronts/back; multi-role carcass and drawer groups retain meaningful hierarchy. Left/Right/Front/Rear hints come from existing occurrence keys, without changing identity or interpreting camera orientation. Group counts do not imply manufacturing interchangeability.

The contextual right panel has consistent headings, spacing and controls. Design shows the same applied-value inspector; Manufacturing wraps the same Basic/Advanced editor, not a replacement form. Existing physical diagrams, face/edge selection, orientation, catalogue choices, exact references, scope, drafts and reviewed Apply remain intact. The old Expand editor shortcut is served by the real **Advanced** entry, which opens the same retained large editor. Deeper field/editor consolidation is reserved for 5UX.8C.2.

## Responsive behavior and renderer lifecycle

Desktop/laptop retains the left tree, large central viewport and right context, with independent pane scrolling and the quick BOM dock. Widths use the existing grid/retained-surface architecture. Shorter model-toolbar rows wrap instead of clipping controls.

At 390 px, Design keeps the model central with a Parts launcher. Manufacturing uses a **Model / Component** presentation switch rather than squeezing an unusably small model above the form. Both surfaces retain their React owners and drafts. A Component view hides the model visually but keeps its host measurable, so opening a saved mobile project still creates one renderer. Moving that same host into BOM or linked Drawing Review restores visible model inspection without another Canvas. No manual XYZ movement is introduced.

The initial trial revealed that `display:none` before renderer initialisation could leave a saved mobile project with zero contexts. The final shell uses a measurable, visually hidden host instead; source geometry and renderer algorithms were not changed. Initial probe evidence is retained under [initial attempts](ux-5ux8c1/validation/initial-attempts/), separate from final verification receipts.

## Shared design tokens

[`workspace-tokens.css`](../src/components/furniture/workspace-tokens.css) defines the reusable palette, control height, spacing and corner radius. [`professional-workspace.css`](../src/components/furniture/professional-workspace.css) applies it to the shell and retained dialogs, while existing editor/viewer styles remain in place.

| Purpose | Tokens / use |
| --- | --- |
| Light surfaces | Background `#F3F5F7`, white surfaces, secondary `#F7F9FB` |
| Text and borders | Ink `#243446`, muted `#526276`, borders `#D3DBE4`, stronger control border `#9BAABD` |
| Design | `#346BA5`, restrained blue tint and active underline |
| Manufacturing | `#7956B2`, purple active tab/inspector accents |
| BOM | `#60788D`, neutral slate inspection accent |
| Drawings | `#25818C`, teal review accent |
| Future Nester | Reserved `#CB843C` token only; no unsupported button or workspace |
| Successful file action | `#36865D` palette token; readable success text uses darker `#276544`, without manufacturing approval meaning |
| Warnings/errors | Amber `#80500C` on `#FFF7E8`; separate red `#A62D40` on `#FFF1F3`; textual status and labels remain |
| Keyboard focus | Explicit 3 px `#245F9D` outline, visible independently of active/hover colour |
| Disabled controls | Opaque `#5B6879` text on `#EDF0F4`; no faded low-contrast engineering instruction |
| Spacing/controls | 4/8/12/16 px spacing, 34 px standard shell controls, 36–40 px inputs/touch controls where appropriate, 7 px common radius |

Colour supplements icons, labels, borders/underlines and explicit status. The underlying model role colours remain unchanged; the surrounding viewport background is a neutral light grey. Existing drawing line styles, paper templates and all technical rendering conventions are unchanged. Contrast verification records actual computed browser colours for representative navigation, Save, unsaved status, inspector labels and disabled Apply, rather than assuming a suggested palette is sufficient.

## Owners and engineering boundaries

| Responsibility | Existing owner retained | Shell change |
| --- | --- | --- |
| Project identity/specification/selection/viewer requests | `FurnitureProjectSession` | Presentation commands and mobile view state; same source generation and selection callback |
| File dirty/revision/recovery/import/export | `ProjectFileControls` + strict `projectFile` parser | Icon/toolbar markup only; original handlers and schema v1 remain |
| Applied manufacturing/catalogue/pins, retained forms, drawing settings | `PanelManufacturingEditor` | Small imperative entry points open its existing tools and inspection owner |
| Full inspection/dock active tab, filters, layout | `UnifiedInspectionDock` / `FullInspection` | `InspectionHandle.open` reaches the existing `full`/`tab` state; no second inspection dataset |
| Draft/undo/scope/consent/Apply | `PanelPropertyForm` / `GuidedPanelSetup` | No source changes to these editors or their domain commands |
| Drawing generation/export/revision/viewport | Existing drawing owners and engines | Top-level launcher and consistent dialog accents; no engine changes |
| Camera/explosion/drawer transforms/WebGL | Existing Canvas, camera and scene owners | Retained host sizing/presentation; no camera or transform algorithm changes |

No changes were made to furniture/manufacturing calculations, physical topology, BOM derivation, variant resolution, catalogue authority, schema-v1 parser, drawing generation/PDF engines or the existing engineering fixture data. Reference requirements remain **29 physical panels / 87 nominal component measurements / 26 core functional relationships**. These are reference-source invariants, not a claim of those counts in every configurable package.

`manufacturingReady=false` remains; unverified hardware remains excluded from approved purchasing. Nominal sizes remain nominal. No cutting-size, machining, CNC, nesting, DWG/DXF, Customer Drawings, XYZ movement or manufacturing release capability is added. No copyrighted standards content was copied; BS 8888:2025 verification remains pending and no conformity is claimed.

## Verification and visual acceptance

Final validation passed: **TypeScript**, **lint with zero warnings**, **1,099 automated tests**, and a **production Webpack build** (`ST78jCyLk8CJclnMwUJTH`). The existing baseline was 1,098 tests; the extra test covers explicit URL/default precedence for the promoted professional shell.

The final build passed **33 production Chrome groups**: 19 shell/navigation/transaction groups and 14 existing physical-traceability groups. There are **31 before / 35 shell after screenshots**, including **31 matching pairs**, plus 18 traceability captures. The final receipts contain no page, console or network errors. Seven computed text-contrast samples pass 4.5:1, with disabled Apply at approximately **4.96:1**. Hash checks confirm **102 protected engineering/drawing/project/viewer/fixture files unchanged** and no application input changed after the final build.

Final receipts, build identity, test totals and feature coverage are indexed in [the evidence gallery](ux-5ux8c1/README.md) and [verification manifest](ux-5ux8c1/validation/verification.json). The [feature preservation matrix](feature-preservation-matrix.md#phase-5ux8c1-implemented-relocations) records previous/new locations, existing owners, access paths and results for relocated controls; the [116-entry coverage ledger](ux-5ux8c1/feature-coverage.json) distinguishes browser verification from retained source/automated coverage.

The production browser checks compare **all sixteen original Custom SVG strings** and **decoded PDF vector/text streams** against the before captures. Workshop 11-sheet and Detailed Engineering 15-sheet PDF streams are also compared. PDF creation metadata is intentionally excluded. No new golden drawing fixtures replace the originals.

Matching before/after captures cover Design, Manufacturing, toolbar, construction/tree, inspector, Model Tools, BOM and Drawing Review at 1590×990, 1440×900, 1024×768 and 390×844. Mobile construction is captured in the existing Parts dialog. Additional transaction screenshots cover reviewed scope, retained Advanced settings and mobile Model/Component views. Visual review checks hierarchy, real reading widths, wrapping, control access and model size; passing tests alone is not visual acceptance.

Browser evidence uses hydrated completed production artifacts with local request routing in Chrome and software WebGL, consistent with prior repository suites. It is not verification of a deployed server or a physical phone. No account, supplier, machine or approval service is available or implied.

## Changed files

- Shell/session markup: `FurniturePreview.tsx`, `ProjectFileControls.tsx`, `WorkspaceTabs.tsx`, `unifiedWorkspace.ts`.
- Existing retained-surface launchers/headings: `PanelManufacturingEditor.tsx`, `UnifiedInspectionDock.tsx`, `UnifiedInspector.tsx`, `UnifiedPartsTree.tsx`.
- New reusable presentation: `WorkspaceNavigation.tsx`, `WorkspaceMenu.tsx`, `WorkspaceIcon.tsx`, `workspace-tokens.css`, `professional-workspace.css` (all under `src/components/furniture/`).
- Verification: `tests/unifiedWorkspace.test.ts` updates the intended default-shell expectation and adds explicit URL/default precedence coverage; `scripts/check-professional-shell.mjs` and `scripts/verify-workspace-interactions.mjs` add production behavior/capture checks.
- Tooling: narrow CommonJS audit-helper rule in `eslint.config.mjs`.
- Documentation: this report, appended implementation matrix/coverage ledger, before/after evidence and verification artifacts under `Docs/ux-5ux8c1/`.

## Remaining limitations and Phase 5UX.8C.2

Basic still has its existing task cards, group selector and physical/scope navigation; Advanced still contains the existing comprehensive form. This phase supplies the shell and access structure, rather than merging their command semantics. Basic field-specific Apply and Advanced all-editable-fields Apply must remain distinct until a separately reviewed contextual-editor change proves equivalent scope/unknown-field behavior.

For 8C.2, consolidate Board/Edges/Faces/Grain/Finish entry points beside the selected component, reduce repeated group/occurrence navigation using shared selection, expose relevant advanced attributes contextually, and keep exact references/evidence one direct action away. Preserve valid review consent/drafts during purely navigational actions and continue explicit confirmation for changes. Do not broaden that phase into geometry, cutting rules, drawing audience generation or nesting.

Physical-device and assistive-technology review remains recommended. Large schedules retain intentional internal horizontal scrolling for all ten fields; long technical records retain optional details. These preserve information rather than hiding it to make a smaller table.
