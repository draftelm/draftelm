# Phase 5UX.8C.3 — Advanced properties and manufacturing inspection

28 November 2026. Implementation and verification in the existing working tree. No commit or push.

Related evidence: [before/after gallery](ux-5ux8c3/index.html), [116-entry preservation ledger](ux-5ux8c3/feature-coverage.json), [Advanced control inventory](ux-5ux8c3/advanced-control-inventory.json), [validation](ux-5ux8c3/validation/README.md), [feature matrix](feature-preservation-matrix.md).

## Actual starting point and safety

The repository was at `0af93f1`, with the reported 8B, 8C.1 and 8C.2 work already present as uncommitted tracked changes and untracked files. This phase builds on that working tree. It does not treat HEAD as the C2 source baseline or replace inherited files with committed versions. The requested architecture, matrix, C1/C2 implementation reports, schedule, modal, physical-reference and roadmap documents were reviewed alongside the real controls and original wireframes/evidence.

The fresh baseline was **1,099 passing automated tests**. Initial Git status and SHA-256 hashes of 1,211 existing files were recorded before editing. Before screenshots came from the actual pre-change production build. A separate temporary replay used the exact initial application inputs to measure before interactions; 170 application inputs were checked against their initial hashes. The shared repository was never reset. Historical 8B/C1/C2 evidence is unchanged.

## What changed

The seven contextual inspector categories remain **Size, Material, Edging, Grain, Faces, Finish and Details**. Their everyday editors, direct product browser and existing focused product-entry forms remain available. The related **Advanced editor · … details** action now opens the same retained editor with only the relevant property groups visible. This is a presentation filter over mounted groups, not a second draft or another engineering editor.

The dialog has direct Material / Edging / Grain / Faces / Finish / Details navigation, a readable component name, **Choose component**, and **Full Advanced editor**. Size continues to use parametric construction and nominal read-only panel dimensions; its Advanced shortcut leads to Material properties, not arbitrary panel-size authoring. Full Advanced retains the comprehensive editor and original supported bulk configuration. The original workspace is retained.

| Related view | Existing properties exposed | Presentation decision |
| --- | --- | --- |
| Material | Material description, manufacturer material codes, exact version selection, reviewed preset staging and definition creation | Codes moved ahead of reusable-definition tools; unrelated grain, face and edge forms hidden |
| Edging | Existing physical diagram, selected physical edge, state/kind/code, nominal treatment thickness, material, appearance and process reference; catalogue and legacy presets | Detailed treatment fields precede reusable tools. Diagram, A/B flip and rotation use the existing exact mapping |
| Grain | Direction, direction sense, explicit matching state/group/sequence/face/origin/registration | Matching group opens directly in the focused view. It remains an unverified requirement, not continuous-grain production capability |
| Faces | Existing face roles and good-face criterion, orientation and references | Separated from surface finish; opposite-face data remains mounted and retained |
| Finish | Existing per-face surface state/reference and versioned finish definition | Same face selection and draft; no newly inferred coating/process rules |
| Details | Source-bound additional requirements, supplied evidence and exact technical references | Readable existing requirements first; detailed evidence remains optional and read only where no authoring command exists |

All prior Advanced control families are audited in the [26-family inventory](ux-5ux8c3/advanced-control-inventory.json), including duplicates with Basic, infrequent technical settings, structured forms, source evidence, exceptions and overrides. Frequency classifications are audit judgements, not measured usage analytics. These 26 audit groupings do not replace C2's 37-family contract. The 116-entry ledger records **34 affected access families**, old/new paths, owners, visibility and verification method. Remaining paths retain C2 access.

## Reusable definitions and technical evidence

The existing inline reusable-definition form is now a focused **Create reusable library proposal** dialog. It retains name, project/company scope and owner, supplied grade/appearance, manufacturer/supplier references, stock-axis/reversal requirements or process reference as applicable. Optional supplied fields are directly visible inside this dialog instead of a disclosure within the inline creator. The original `saveVersion` command, immutable version rules, provisional status and explicit reviewed staging are unchanged. Creating a definition neither applies a panel specification nor approves evidence.

The Material creator and each physical face/edge creator remain mounted under their existing keyed draft. Closing, changing categories or entering/leaving Full Advanced does not discard unfinished values. The separate replaceable local edging presets remain separate compatibility tools; no library migration or silent merging was performed.

Technical References continues to use the existing focused seven-reference dialog, labelled records and exact copy actions. Source/catalogue evidence and the optional exact payload remain reachable on request. Ordinary views use readable names and summaries rather than serialized identity blocks. Supplied source fields have not been converted into unsupported authoring controls.

## Selection and state ownership

| State | Existing authoritative owner / behaviour |
| --- | --- |
| Physical selection | `FurnitureProjectSession`, shared with tree, canvas, BOM, schedule and drawing navigation; exact occurrence IDs unchanged |
| Applied specifications, catalogue and panel presentation views | `PanelManufacturingEditor`; original validation, source bindings and commit callbacks |
| Per-panel draft, undo/history and Advanced review | Keyed `PanelPropertyForm`; same draft passed through focused/full views |
| Basic field mask, compatible scope, explicit subset and reviewed command | `GuidedPanelSetup`; all existing staging/commit handlers unchanged |
| Unfinished proposal/product fields | Existing `CataloguePresetPicker` / product chooser instances; no copied external form store |
| Inspection tab, filters and layout | Existing `UnifiedInspectionDock` / `FullInspection`; selected detail is a live applied projection |
| Drawing generation and revision | Existing drawing request, profile and engine; new inspection shortcut reuses the same exact occurrence request |

Supported selection remains the actual domain: unit construction, existing assembly/tree selection, exact physical panel and its existing face/edge presentation references. Application group/role scope remains distinct from inspected selection. No new assembly editor, arbitrary multi-selection command or component geometry owner was introduced.

New Advanced-category, inspection-detail, table/model and mobile-filter presentation flags are session-local UI state. No schema-v1 field was added. Existing Save/Open/recovery payloads and their strict validation remain authoritative.

## Review, scope and Apply

The workflow remains **Draft → Review changes → Confirm scope → Apply to project → Save project**.

Basic retains its field-specific command and exact explicit field mask. Advanced retains its existing **all editable fields** command, including unknown values and pending values in other categories. The focused Advanced view therefore shows an explicit warning and exact target count. Hiding a property group does not narrow the Advanced proposal. Users needing a subset return to the contextual inspector's existing Scope & fields surface. This distinction is intentionally retained rather than changing engineering semantics during a presentation phase.

All current target checkboxes, compatible role guards, before/after comparisons, occurrence exceptions, target-draft replacement safeguards, conflict checks, confirmation invalidation, Undo draft change and Restore applied values remain. Nothing applies or approves on navigation. Changing a draft value invalidates its review/consent; navigation alone follows the established behaviour. Applied-but-not-file-saved status remains separate from pending and reviewed state. Inspection and drawings use applied values even when another editor value is pending.

The [authority audit](ux-5ux8c3/validation/source-authority.json) compares 19 unchanged command functions and four additional authority definitions against the actual initial source: root session/selection, schema-v1 capture, partial-field commit and Basic consent context. `closeDrawing` is intentionally extended with a presentation-only inspection-resume callback.

## BOM, Schedule and Issues

| Surface | Responsibility | Retained access |
| --- | --- | --- |
| BOM | Physical components, quantities, nominal dimensions, material/variant summaries and unverified hardware allowances | Existing group/role/search filters, exact row selection and source records; hardware approved purchasing quantity remains zero |
| Manufacturing Schedule | The actual applied ten business fields, nominal mm and manufacturing limitations | Original 29×10 reference cells remain; all ten fields also appear in selected-component cards |
| Issues | Actual blockers, missing specifications, unverified/provisional sources and informational notes | Existing diagnostic proof, exact affected sets and supported property/face/edge destinations |
| Technical references | Exact identities, pins and supplied evidence | Existing labelled/copyable traceability dialog; optional exact records, not a new approval mechanism |

**Specifications** on a row, or **Selected component details**, opens the applied specification inside the same spacious inspection dialog. It includes the ten existing fields, readable faces/edges/matching/additional-requirement notes, existing catalogue details, seven-reference traceability and optional exact BOM/variant/source evidence. It derives from the current applied record and existing `panelPropertyNotes`; it owns no editable specification. Face A / 0° is explicitly labelled as the read-only edge naming convention and does not change the editor's retained view.

The table retains sticky row identity, search, role/group filters, exact occurrence counts, selected-row reveal, bidirectional model selection and all ten schedule fields. **Focus table / Show linked model** changes layout using the same retained live Canvas. It does not mount another renderer. The default linked model and compact bottom dock sizes are unchanged. On mobile the existing Table & issues / Live 3D switch remains; optional filters are collapsed initially with an explicit match-count button. Search/group/role values stay mounted and survive closing that filter section.

The issue audit found a real rendering bug: `displayedIssues` was calculated, but the category list still rendered all `review.issues`. The list and category counts now use the filtered collection. Corrective actions also honour the visible exact occurrence filter while retaining the original diagnostic's full affected set and proof. A label distinguishes shown from total affected occurrences. This is a view filter, never a proposal scope change.

Diagnostics within the chosen Issues category open directly. Supported actions still pass through the original revision/applied-proof check. Exact physical references remain exact; no automatic face flip, override, source approval or Apply occurs. Generic source/conflict actions retain an honest explanatory destination when the domain cannot identify one precise corrective field.

The selected applied detail offers the existing exact-panel drawing request. Closing Drawing Review restores that inspection detail, tab and filters. Existing editor-to-drawing return remains available. Corrective property buttons use the same navigation adapter and retain pending drafts.

## Measured interactions and visual review

Measurements use Chrome at 1440×900, one fresh reference project per task, identical task boundaries and synthetic uncommitted input. They count recorded actions, not timing, expertise or total production task duration. Necessary Review/confirmation/Apply steps were not removed. See [before measurements](ux-5ux8c3/before/measurements.json), [after measurements](ux-5ux8c3/after/measurements.json) and the [measurement script](../scripts/measure-advanced-inspection.mjs).

| Recorded task | Before actions | After actions | Before scroll | After scroll |
| --- | --- | --- | --- | --- |
| Supply grade in reusable material proposal | 5 | 4 | 390 px | 386 px |
| Stage independent grain matching | 4 | 3 | 1148 px | 418 px |
| Inspect all ten applied fields for selected component | 2 | 2 | 962 px | 0 px |

Material/grain scroll is the measured sum of scroll changes needed to locate the recorded controls, including the focused creator. Inspection scroll measures horizontal traversal only; the component cards still need vertical scrolling. Material grade saves one disclosure decision but has nearly the same measured scroll. Grain removes the extra matching disclosure and substantially reduces traversal. The ten-field inspection route remains two actions while removing 962 px of horizontal traversal; the comparison table is retained.


Before screenshots are the original pre-change build; measurement replay is separately identified because the initial capture did not include scroll instrumentation. No screenshot was reconstructed or represented as a live capture. The gallery pairs matching widths/states and separately identifies additional preserved-workflow screenshots.

Images were actually inspected for labels, hierarchy, focus, wrapping, form widths, model framing and scroll behaviour. Inspection exposed the mobile filter-space problem; collapsing optional filters increases the useful data area without deleting controls. Material codes no longer sit below unrelated editing groups. Edging details appear before reuse tools and keep their physical diagram. Applied specification cards avoid a horizontal read across all ten columns; the full comparison table remains available. Full Advanced deliberately remains long for comprehensive configuration, and phone forms still need vertical scrolling.

## Verification and invariants

- TypeScript, lint and Webpack production build: passed; final build `YGxEcRJEOe2_0JM7WUtMJ`.
- Full automated tests: **1,099 passed, zero failures**, against the final source.
- Production Chrome 158.0.8127.37: **25 recorded check groups**, 119 final after captures, zero page/console/network errors. Four sizes: 1590×990, 1440×900, 1024×768, 390×844; 52 original before captures.
- Exact original output parity: **16 Custom SVG strings and decoded PDF streams**, plus Workshop 11 and Detailed Engineering 15 PDF streams unchanged.
- Coverage: 116 original entries accounted for; inherited C2 37-family contract retained; 34 current access families mapped and 26 Advanced/inspection audit groups.
- Source authority: 19 original command functions and four additional authority definitions unchanged; one active WebGL context in every recorded capture. No engineering/schema/drawing engine changes.


Source integrity records **1,211 initial files: 1,200 unchanged, eleven intentional existing-file edits and no missing files**. All 81 domain/drawing/project files, ten viewer files and 37 existing test files are unchanged. No input drift occurred after the final build. The sixteen reference comparisons use exact SVG strings and decoded PDF vector/text streams, not PDF timestamps or page counts alone. Workshop and Detailed Engineering streams are compared separately.

Preserved reference invariants are **29 exact physical panels, 87 nominal measurements and 26 functional relationships**, alongside the existing parametric calculations, BOM/variant identities, edge/face/grain semantics, immutable catalogue pins, reviewed Apply, project schema v1, drawing source/revision rules, `manufacturingReady=false` and zero approved purchasing for unverified hardware. Unit regressions exercise their meanings and identities, not just counts. One active WebGL context is checked through editor, inspection, drawing and Model Tools transitions.

Chrome uses the actual Webpack production HTML/JS/CSS routed locally by Playwright; it is not the development server. This validates client behaviour and exports, not a deployed network service. Mobile evidence is emulated Chrome, not physical touch hardware or assistive-technology certification. Optional engineering metadata fields were source-audited in full; not every supplied override was individually authored in Chrome.

## Actual changed files in this phase

Nine existing application components changed relative to the inherited C2 tree:

- `PanelPropertyForm.tsx`: contextual mounted groups, code/treatment ordering, explicit all-fields policy and retained per-face/per-edge creator instances.
- `PanelManufacturingEditor.tsx`: focused/full Advanced navigation, relevant focus, same retained editor and exact inspection-drawing return.
- `CataloguePresetPicker.tsx`: focused definition dialog and directly visible optional fields; original version/staging commands retained.
- `GuidedPanelSetup.tsx`: category-specific Advanced launcher label only.
- `FullInspection.tsx`: clear responsibilities, applied detail, table focus, retained filters and mobile filter access.
- `UnifiedInspectionDock.tsx`: optional exact drawing callback and existing dialog resume.
- `ManufacturingSchedule.tsx`: correct filtered diagnostics/action rendering and direct issue detail.
- `FurniturePreview.tsx`: new stylesheet import only.
- `presentation/WorkspaceDialog.tsx`: initial focus runs when opening, preserving keyboard focus when an already-open dialog changes its contextual title. Existing close/Escape/return behaviour remains.

New application files are `InspectionOccurrence.tsx` and `advanced-inspection.css`. The stylesheet reuses the professional workspace's neutral tokens, manufacturing purple, warning/focus/disabled semantics and responsive layout. No new engineering colour meaning was introduced. Existing active inspector category text/background contrast is measured in Chrome; this is not a claim of a complete accessibility audit.

New verification scripts are `check-advanced-inspection.mjs`, `verify-advanced-inspection.mjs`, `verify-preserved-inspector-8c3.mjs` and `measure-advanced-inspection.mjs`. Historical scripts/evidence are preserved. Documentation adds this report/evidence and updates the preservation matrix and roadmap. Initial and final Git status receipts distinguish inherited changes from this phase.

## Limits and readiness for 5UX.9

Full Advanced's all-fields review, explicit wider-scope selector, legacy preset manager and optional exact source payload remain because their semantics cannot safely be collapsed into everyday field-specific editing. Source-bound additional requirements remain read only. Library creation remains an explicit provisional operation. No unsupported hardware editor, direct approval control or inferred supplier/machine value was added.

The interface consolidation cycle is ready to hand off to a scoped **5UX.9 Customer and Manufacturing Drawings** task. Existing drawing engine, packages, exact selection, vector viewer/export and return context can be reused. Customer Drawing generation and durable customer review are not implemented. Establish audience/revision/dimension/review contracts before changing the engine; preserve original reference outputs until a deliberate drawing-engine phase. Durable review requires a separate schema/identity decision.

Standards verification against appropriately licensed BS 8888:2025 and referenced standards remains pending. Existing drawing conventions/templates are unchanged, no protected standards text/PDF/assets were added, and no BS 8888 conformity is claimed. Phase 5D.5 remains the prerequisite for verified cutting sizes and production nesting. Cutting/finished-size rules, manual XYZ movement, nesting, machining and CNC/DWG/DXF remain outside this phase. Physical-device, assistive-technology and manufacturer walkthroughs remain useful acceptance work.
