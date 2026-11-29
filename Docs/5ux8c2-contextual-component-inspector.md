# Phase 5UX.8C.2 — contextual component inspector

Implemented locally on 28 November 2026. Nothing committed or pushed. Final verification receipts are linked below.

## Starting state and preservation boundary

The actual repository is still at `0af93f1` (Phase 8A). Phase 8B documentation and Phase 8C.1 source/evidence were present as **uncommitted work**; they were preserved. The professional workspace was already the default, with the original workspace retained. The starting production build was `ST78jCyLk8CJclnMwUJTH`. A fresh baseline run passed **1,099 tests**; the reported 33 browser groups belong to 8C.1 and are not counted again as new evidence.

Read the requested architecture, preservation matrix, compact/all-group manufacturing, 7C.2/7C.3 corrections, 8A traceability and roadmap documents; reviewed the actual original wireframes, source owners and live production controls. Some older documents describe superseded partial saving, opt-in workspace defaults or nested exact-ID disclosures. Current schema-v1 Save/Open, professional-default shell and seven-row traceability dialog take precedence.

[Initial Git status](ux-5ux8c2/validation/initial-git-status.txt) and [baseline hashes](ux-5ux8c2/validation/initial-file-hashes.json) record inherited work. The implementation changes presentation components, not engineering engines. It introduces no runtime dependency or new project-file keys. Competitor preferences were used as general interaction principles only; no competitor interface, assets, code or proprietary design was accessed/copied.

## Implemented inspector

The professional Manufacturing inspector now has one **Size, Material, Edging, Grain, Faces, Finish, Details** category strip. Original labelled icons supplement words; selected tabs also have an underline/border and semantic `aria-selected`. Arrow keys, Home/End and roving keyboard focus select categories. The selected-component identity and strip stay available as the inspector scrolls; it does not resize the model.

Faces is an additional supported category because appearance roles and good-face acceptance criteria already exist independently of finish. There is no Hardware category or invented editor. Selecting a category replaces the visible content. One stable property-editor React subtree is moved between the professional and original display slots using the existing `RetainedSurface`; category switches leave that subtree mounted, retaining unfinished provisional forms across category and compatibility switches as well as the authoritative per-panel draft. No category selection invokes Apply, resets scope or changes geometry.

| Category | Existing functionality reused | Boundary |
| --- | --- | --- |
| Size | Read-only model X/Y/Z and physical panel U/V/thickness; directs users to the existing four whole-unit Construction inputs | Nominal dimensions only. Cutting and finished dimensions explicitly **Not established**. No arbitrary component resizing |
| Material | Existing versioned board browser/search, explicit pin staging, direct provisional description and provisional product dialog | Source stock/thickness checks unchanged; selection does not apply/approve/resize |
| Edging | Compact interactive physical diagram, A/B and 90° turns, named edge list and lengths; exact product, provisional, none, unknown, generic and detailed treatment fields | One physical edge is targeted at a time; staging several individual edges remains possible. No new multi-edge command or allowances |
| Grain | Existing direction choices and physical arrow | Advanced opens at existing grain controls; direction sense and explicit matching/registration remain available. Continuity remains unverified |
| Faces | A/B, appearance/visibility roles, detailed roles and good-face acceptance requirement | Camera visibility confers no face requirement. Opposite-face data stays independent |
| Finish | Independent physical A/B product/reference, explicit no finish and unknown | Existing shared face state and exact version pins |
| Details | Original compact read-only orientation, good-face summary and four edge dimensions **inline**, technical traceability action, applied-role diagnostics and source/revision dialog | No encoded identity/fingerprint/payload wall in the ordinary inspector; original exact references remain copyable in focused dialogs |

The **Advanced editor** action is available from every category and navigates to the relevant existing field in the full retained dialog. It reuses the same draft. Material codes, stock orientation/catalogue definitions, direction sense, explicit grain matching, process/verification evidence, reusable versions, legacy edging presets, all-fields bulk scope and their existing review remain available. This slice does not flatten every Advanced field into the everyday editor.

Human names retain the tree’s existing Left/Right/Front/Rear qualifiers in the inspector, scope/review and professional chooser, while canonical IDs remain unchanged. The inspector header offers **Choose component** as an alternative to model, tree or BOM selection. The focused dialog contains the existing group/role controls and an exact physical occurrence list, available across all panels in the professional workspace. Normal use no longer requires navigating group → role → occurrence before editing an already selected panel. The original workspace retains its established Basic/Advanced presentation.

## Actual selection and state ownership

| Selection/context | Supported behavior | Authority |
| --- | --- | --- |
| Whole furniture | Width, height, depth and drawer-count construction inputs in Design/Parts; original validation and regeneration | `FurnitureProjectSession` source specification; not a new selectable assembly object |
| Assemblies | Existing tree hierarchy and drawer-group controls; selecting a drawer can highlight its exact constituent panel IDs | Existing physical selection owner; no new assembly property editor |
| Individual panel | All seven categories; active exact physical occurrence shared with model/tree/BOM/schedule/drawing navigation | `requestedSelection` → `selectPanels` in `FurnitureProjectSession` |
| Several physical IDs | Existing grouped BOM/drawer selection remains supported; inspector shows active occurrence and explains that proposal scope is separate | Same root selection; no invented arbitrary multi-selection editor |
| Physical face | Existing A/B view and face-specific requirement/finish target | `panelViews` in `PanelManufacturingEditor`; existing topology mapper |
| Physical edge | Existing exact edge key, diagram/list selection and per-edge draft target | Keyed `PanelPropertyForm`; not a second root selection store |
| Group/role scope | Existing derived compatible role and explicit occurrence subset; defaults/guards unchanged | `GuidedPanelSetup`; application scope is distinct from inspected selection |
| No selection | Existing choose-panel guidance; no fabricated unit/assembly editor | Empty reconciled root selection; retained drafts remain mounted |

`PanelManufacturingEditor` still owns the applied session, catalogue, panel views, visited/recovered forms, drawing state and snapshots. It now additionally owns a **presentation-only** category so compatible component changes preserve it. All current physical panel types support the category set. Incompatible/invalid/stale sources retain their original blocking presentation and inert forms.

`PanelPropertyForm` remains the keyed draft/history/Advanced-review owner. `GuidedPanelSetup` retains its exact field mask, role scope, field-specific review, confirmation and callbacks. Product chooser-local unfinished fields/search remain in the existing mounted children. [Source control audit](ux-5ux8c2/source-control-audit.json) confirms **19 original staging, review, Apply, replacement, save/load and guard functions are unchanged**.

Size/Details are session navigation and do not add serialization keys. Existing schema-v1 recovery still records the most recent supported property question, selected edge, bound draft and existing scopes. Opening a project does not promise restoration of a Size/Details tab or checked consent.

## Draft, scope, review, Apply and Save

The persistent action area shows deduplicated **selected-only** and **compatible-role** choices, plus the exact target/field count. **Scope & fields** opens the original occurrence checkboxes and included-field mask in a focused dialog. The single back panel has one equivalent scope choice; similar sizes or equal counts are never used to infer scope equivalence.

The existing role default is preserved: a new front proposal may initially target four fronts. Existing proposals never broaden on category/component changes, drawer additions or scope-dialog opening. Recovered cross-role scopes retain their IDs visibly and block Basic review until explicit narrowing; they are not silently rewritten. An Advanced wider scope retains its separate semantics.

Edits can accumulate across categories. The included-field mask is explicit, and Review shows every included field and occurrence. To apply only an edge while keeping pending Material/Finish edits, uncheck those fields in Scope & fields, then review the narrower proposal. Nothing automatically applies another draft just because its category was visited.

The workflow remains **Draft → Review changes → confirm exact fields/scope → Apply to project → Save project**. Status text distinguishes applied values, pending draft, blocked draft, reviewed proposal and applied-but-unsaved values. Before/after comparisons, exact scope, catalogue versions, per-occurrence differences, conflict warnings and unknown values remain available. Unchecked fields/unselected occurrences retain their original records. Differences inside an included field are reviewed replacements, not automatic exception inheritance.

The existing context fingerprint still invalidates consent on changed draft, field mask, scope, applied document, catalogue, source/revision, view or synthetic provenance. Category/trace/source/drawing navigation alone does not invalidate an otherwise valid proposal. Other targeted panels with pending drafts retain the separate replacement confirmation. Advanced retains its **all editable fields** command; it is not silently substituted for Basic's field-specific command.

Undo/Restore retain the existing per-panel history and applied baseline. Drawing/schedule generation consumes applied values only. Save is a separate schema-v1 file download with optional bound pending recovery; Open restores data but resets consent. No modal close performs Apply.

## Measured task changes

Measured in production Chrome at 1440×900, starting in Manufacturing with Drawer 1 front inspected, Material active and role scope four. Counts include the explicit category activation, one text-entry action where applicable, single-panel narrowing, Review, confirmation and Apply. They exclude opening Manufacturing, individual keystrokes, pointer travel and automatic scrolling. Both measurements use the same start/finish conditions; they are not timed workshop usability studies.

| Completed task | Before | After | Unnecessary decision removed |
| --- | ---: | ---: | --- |
| Enter provisional board description and apply to this front | 7 | 6 | Description is directly visible; no preliminary description disclosure |
| Select physical Left edge, propose no treatment and apply to this front | 8 | 7 | Diagram and treatment belong to the same category; no “navigate to physical diagram” intermediary |

Scope/review/confirmation were retained. Recorded product creation/search still uses its focused dialog; this report does not claim that catalogue sourcing or all Advanced tasks are faster. [Before actions](ux-5ux8c2/before/task-measurements.json) · [after actions](ux-5ux8c2/after/task-measurements.json).

## Screenshots and visual review

Captured the actual before application at **1590×990, 1440×900, 1024×768 and 390×844** before rebuilding, then the same representative states after implementation. [Comparison gallery](ux-5ux8c2/index.html) and [capture/verification receipts](ux-5ux8c2/after/verification.json) identify builds and viewports.

| State | Before, 1440×900 | After, 1440×900 |
| --- | --- | --- |
| Default inspector | [Before](ux-5ux8c2/before/1440-default-inspector.png) | [After](ux-5ux8c2/after/1440-default-inspector.png) |
| Size | [Earlier inline nominal model dimensions](ux-5ux8c2/before/1440-default-inspector.png) | [Dedicated Size category](ux-5ux8c2/after/1440-size.png) |
| Material | [Before](ux-5ux8c2/before/1440-material.png) | [After](ux-5ux8c2/after/1440-material.png) |
| Edging | [Before](ux-5ux8c2/before/1440-edging.png) | [After](ux-5ux8c2/after/1440-edging.png) |
| Grain | [Before](ux-5ux8c2/before/1440-grain.png) | [After](ux-5ux8c2/after/1440-grain.png) |
| Finish | [Before](ux-5ux8c2/before/1440-finish.png) | [After](ux-5ux8c2/after/1440-finish.png) |
| Technical dialog | [Before](ux-5ux8c2/before/1440-technical-details.png) | [After](ux-5ux8c2/after/1440-technical-details.png) |
| Advanced | [Before](ux-5ux8c2/before/1440-advanced.png) | [After](ux-5ux8c2/after/1440-advanced.png) |
| Draft review | [Before](ux-5ux8c2/before/1440-draft-review.png) | [After](ux-5ux8c2/after/1440-draft-review.png) |
| Group scope | [Earlier inline scope](ux-5ux8c2/before/1440-group-scope.png) | [Focused scope](ux-5ux8c2/after/1440-group-scope.png) |
| Mobile inspector | [Before, 390 px](ux-5ux8c2/before/390-default-inspector.png) | [After, 390 px](ux-5ux8c2/after/390-default-inspector.png) |

The before application had no Size/Details category; the gallery labels those earlier equivalents honestly. Screenshots show the active surface, not all content in a scrolling inspector. Additional captures show Faces, selected product facts, mirrored traceability, blocked recovered scope and mobile Model Tools.

Screenshot review caught a phone layout with too little editor room and a keyboard shortcut targeting a hidden retained Basic control. The final presentation compacts the selected summary/category controls, enlarges edge labels, retains identity beside the sticky category strip, reserves scroll padding so focused controls stay between the heading and review area, and focuses the visible Advanced control. Visual inspection checks reading widths, category hierarchy, diagram labels, visible scope/status, contained dialogs and phone wrapping. The central furniture viewport retains its layout; Model Tools remains a floating non-modal overlay. Mobile retains the supported Model/Component switch and measurable retained Canvas. Long product evidence/Advanced forms still require vertical scrolling; category navigation and review actions remain available. Text contrast samples and labelled/keyboard controls supplement visual inspection; automated checks alone are not visual sign-off.

## Verification

TypeScript, lint (zero warnings), the production Webpack build and **1,099 / 1,099 automated tests** pass, with no failed/skipped/cancelled tests. Final build `m0KbH6UIrOsoX4p-yYqlD` passes **16 production Chrome check groups**, with **61 after screenshots**, **36 fresh before screenshots / 36 matching pairs**, zero page/console/network errors and one active WebGL context. Eight new-category text samples meet 4.5:1; the lowest measured ratio is **6.24:1**. The two final-build measured tasks take **6 and 7 actions**, versus **7 and 8** before.

The 16 groups are the new phase's task-based grouping; they are not a claim to have rerun all 33 historical 8C.1 groups unchanged. They explicitly cover the requested A–O scenarios. Actual hit-testing verifies that Material/Edging controls are exposed between sticky regions, rather than merely present in layout. Tall side labels are checked at actual SVG display scale.

The integrity check accounts for **1,058 pre-existing files**, with no missing files and **1,049 unchanged**. The nine intentional existing-file changes are the preservation matrix and eight presentation components; two application files are new. All **81 domain/drawing/project files**, **10 viewer files** and **37 existing test files** are unchanged. The original 19 command/guard functions, root selection/session, schema-v1 capture, partial-field commit and consent-context definitions remain unchanged. No application input drifted after the final build.

Required commands: `npx tsc --noEmit --pretty false`, `npm run lint`, `npm test`, `npm run build -- --webpack`. [Logs](ux-5ux8c2/validation/README.md) and [machine receipt](ux-5ux8c2/validation/verification.json) record exact results, final build, source hashes and browser scope.

Production Chrome serves completed local `.next` HTML/JS/CSS/fonts through offline request routing. This verifies a hydrated production application, not a deployed host. Browser automation/tooling is reused from the existing external Playwright installation. It does not add a package dependency. The new repeatable suites are `scripts/check-contextual-inspector.mjs`, `scripts/verify-contextual-inspector.mjs` and `scripts/measure-inspector-tasks.mjs`.

The suite exercises A–O: compatible category changes; drawer-bottom provisional edging; three retained property drafts; explicit edge-only Apply; role bulk review; preserved individual exceptions; all A/B/turn mappings including imported mirrored frames; Advanced and exact references; exact-panel drawing return; Save/Open and consent reset; original drawing parity; actual model/tree/BOM/schedule selection and issue focus; reachable editor families; four viewports, roving tabs, measured contrast and one live renderer. Source auditing covers every inventoried control family. It does not claim every optional engineering field was individually edited in a browser or that all historical browser suites were rerun unchanged.

Reference safeguards remain **29 physical panels / 87 nominal component measurements / 26 core functional relationships**, original geometry/BOM/variant identities and mapping, versioned catalogue pins, schema v1, drawing source/revision protection, `manufacturingReady=false` and zero approved purchasing of unverified hardware. All sixteen original Custom SVG strings and decoded PDF vector/text page streams must match the fresh before capture; Workshop 11 and Detailed Engineering 15 streams are compared too. PDF creation metadata is excluded from byte parity. No golden engineering fixtures are rewritten.

## Incremental changed files and reuse

Relative to the actual 8C.1 starting state, presentation changes are:

- `GuidedPanelSetup.tsx`: one retained field-editor subtree across professional/original slots, category composition, inline Details, persistent existing scope/review access. Original command functions retained.
- `PanelPropertyForm.tsx`: forwards category/Advanced/source navigation into the existing shared draft.
- `PanelManufacturingEditor.tsx`: session category, focused component chooser, relevant-field Advanced focus and source dialog access. Original applied session/snapshot/selection/replacement handlers retained.
- `ManufacturingProductChooser.tsx`: persistent seven-field product facts and concise source/approval summary; original selector/provisional/version logic retained.
- `ManufacturingWorkflowBar.tsx`: explicit blocked/reviewed presentation of existing state; original callbacks retained.
- `PhysicalReferences.tsx`: inline option for the existing read-only orientation summary; exact trace values/copy dialog unchanged.
- `WorkspaceIcon.tsx`: original property category line icons; earlier shell icons retained.
- `FurniturePreview.tsx`: imports the contextual stylesheet; previous 8C.1 session and layout changes retained.
- New `InspectorCategories.tsx` and `contextual-inspector.css`: labelled category navigation, readable occurrence qualifiers, keyboard behavior and existing-token styling.
- The three browser scripts above, this document, preservation matrix and phase evidence/coverage ledgers.

These component paths are under `src/components/furniture/`. See the [repository integrity report](ux-5ux8c2/validation/repository-integrity.json) for actual incremental files, all inherited files preserved and final-build input hashes. Unrelated inherited 8B/8C.1 changes are not relabelled as authored by this phase.

## Limitations and recommended 5UX.8C.3 scope

The full Advanced editor remains a deliberate compatibility surface. Category-specific field focus reduces navigation but does not yet replace its longer forms or merge its all-fields Apply with Basic. Clean role scopes and Size/Details category choices remain session navigation; only the existing pending recovery contract is durable. No new selection type, verification authority, supplier data, cutting/finished sizes, allowances, hardware operations, manual XYZ, drawing categories or nesting were introduced.

For 8C.3, consider focused Advanced requirement/registration editors extracted from the same owners, clearer readable names and selected-field exception review, with explicit acceptance tests for unchanged command masks, exact targets and review invalidation. Avoid adding an inheritance/override policy or target-draft merge without its own domain design. Validate actual workshop/assistive-technology use and physical touch devices; current mobile checks use Chrome emulation. Continue the 8B roadmap's separate Phase 5D.5 verified cutting-dimension prerequisite before any production nesting work.

Existing drawing algorithms/templates and standards policy are retained. Verification against appropriately licensed BS 8888:2025 and referenced standards remains pending. No protected standard content/PDF was added and no BS 8888 conformity is claimed.
