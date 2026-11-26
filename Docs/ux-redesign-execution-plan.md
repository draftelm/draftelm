# UX redesign execution plan — Phase 5UX.5A

**Phase 5UX.7B.1:** [Unified layout and engineering-reference cleanup](5ux7b1-layout-readability.md) repairs container-aware forms, structured source summaries and desktop pane containment. Engineering engines, exact source identities, project schema v1 and the original drawing fixtures remain unchanged. Earlier layout descriptions below are historical.

**Phase 5UX.5D.2:** [Purpose-based drawing packages](purpose-based-drawing-packages.md) adds Workshop / Detailed Engineering / Custom, exact generated contents and linked review. Original output remains available; project schema v1 and drawing engines remain unchanged.

**Phase 5UX.5D.1 update:** [Workshop Schedule and issue navigation](intelligent-manufacturing-schedule.md) adds concise role summaries, exact occurrence detail/actions and evidence-backed review links. The original ten-field dataset, manufacturing variants, drawing/PDF engines and project schema v1 remain unchanged. Earlier descriptions of the dense screen table are historical.

**Phase 5UX.5C update:** [Compact manufacturing across all component groups](all-component-manufacturing.md) adds four navigation groups (4 fronts / 4 main carcass / 1 back / 20 box panels), derived role views and role-scoped Basic proposals. Older three-group descriptions below are historical. Physical assemblies, generic reviewed Apply and project schema v1 remain unchanged; older broad draft scopes recover intact and require explicit narrowing in Basic.

**Phase 5UX.4 implemented:** [Complete project saving and recovery](project-save-recovery.md) now provides portable Save/Open/New project, full source and catalogue/profile recovery, and optional source-bound uncommitted panel drafts. Earlier partial-save audits below are historical where superseded. The [version-1 file contract](project-file-format.md) documents validation, exclusions and compatibility.

**Phase 5UX.5B implementation:** [Compact visual manufacturing](compact-visual-manufacturing.md) now provides the compact panel/scope view, contextual product selection, optional supplied product metadata and condensed field review. Historical descriptions below remain as phase records; full-project recovery and approval services are still future work.

**Planning only, 24 November 2026.** The [gap analysis](competitor-ux-gap-analysis.md) records observations; the [interface blueprint](draftelm-interface-blueprint.md) defines proposed behaviour. This document authorises no source change or release transition. Milestone labels below are proposed planning labels, not claims that 5UX.4 or later code exists.

## First implementation slice

Recommend **5UX.5B: a compact drawer-front decision workspace using current catalogue records**. Put role/reference, an enlarged existing A/B diagram, one contextual decision, proposal scope and Review within one understandable desktop surface. Keep the existing field command, editor draft and Advanced controls. Make the selected board/band entry persistently visible, with More details and an honest empty-library state.

This slice can work without full-project saving or a new catalogue schema, provided partial-saving limits remain explicit. It must not be marketed as the complete exact-product browser: brand/range/type/decor facets need the next data stage. Do not bundle those additions, a new start screen, persistence and export redesign into one rewrite.

Acceptance demonstration: open the four-drawer reference at 1500 × 1100; find Fronts (4), see the selected physical panel and proposed targets together; with no library, continue unresolved; with an explicitly synthetic local fixture, propose a pinned board and one edge treatment; review/confirm only those fields; inspect unchanged other fields and the updated schedule. Advanced and workspace round trips retain the exact pending draft, physical edge and source. No specification applies before confirmation.

## Small stages and dependencies

Effort is relative: **S** = one contained composition/adapter change; **M** = several UI/state seams and interaction regressions; **L** = versioned data/recovery contracts or multiple coordinated surfaces. These are planning categories, not calendar estimates. Catalogue supply and engineering review can dominate elapsed time.

| Stage | Reuse / proposed work | User-visible outcome | Dependencies | Effort |
| --- | --- | --- | --- | --- |
| B1 Compact front setup | Existing FurniturePreview/editor/form/guide/diagram. Change composition and presentation ownership only. | Diagram, active decision and explicit scope together; persistent chosen product summary; contextual More details. | Current 5UX.3 contracts; screenshot baseline. | M |
| B2 Readable proposal review | Existing `PanelFieldReview`, exact IDs, confirmation and modal. Add presentation grouping and named exceptions. | Identical changes summarised once; differences/destructive replacements open; confirmation easy to find. | B1; no domain schema changes. | M |
| C1 Exact-product catalogue metadata | Existing strict catalogue parser, immutable pins, staging and legends. Design optional structured product facets and version migration. | Supplied manufacturer/range/type/decor/thickness distinguish exact records without parsing names. | Agree schema/source meaning; real shop examples or labelled synthetic fixtures. | M |
| C2 Exact board/band picker in Basic | Existing catalogue compatibility checks and draft staging, plus C1 metadata. | Search/facets/result details in Basic; one chosen version, no forced Advanced switch. | C1; B1. No authenticated company approval required for honest provisional use. | M |
| D1 Visual edge sets / scoped exception review | Existing panel mapper and multi-field proposal contract; new UI physical-edge set and explicit exception policy. | Select several physical edges, review named scope, preserve explicit excluded exceptions. | B2; mapping and conflict tests. Heterogeneous automatic remapping stays blocked. | M |
| P1 Full local project snapshot | Existing engine inputs, source checks, catalogue/property parsers and profile migrations. New versioned furniture envelope and transactional restore. | Complete applied project save/reload; legacy partial import explained. | State/persistence contract below; can proceed in parallel with C1/C2 planning, without concurrent edits to shared owners. | L |
| P2 Pending-draft recovery | Extract only required draft/proposal/view state from retained forms into a serialisable furniture session controller. | Explicit recover/discard/compare after reload or crash; drafts never auto-apply. | P1; define stable draft schema and geometry compatibility policy. | L |
| E1 Actionable unresolved summary | Existing diagnostics/IDs/source and drawing coverage. Add scoped display/navigation adapter. | Click an implemented issue to reach the right panel/field/drawing. | B1; no new engineering checks. | M |
| E2 Review / purpose-based Export | Existing drawing generator, profiles/preferences, vector preview/PDF and stale cancellation. Separate output scope; add page navigator and reviewed preset policy. | Actual included/omitted pages, explicit scope and preliminary PDF. | E1 and output policy; P1 before promising reopen/repeatable project pack. | L |
| F Supported project start / libraries administration | Current chest route, catalogue authoring and exact selection. Separate older home prototype; consolidate legacy edging through reviewed migration. | Honest Start reference/Resume saved project; administration outside everyday decisions. | P1 for Resume/recent jobs; C1 for library migration. Simple truthful entry copy may ship earlier. | M |

Keep B1 and B2 reviewable as separate changes. Each must ship with existing drawing access and Advanced functionality intact. C1 is a data foundation, not a reason to remove working code-based presets while waiting for complete company catalogues.

### Stage acceptance, risk and mitigation

| Stage | Minimum independently testable acceptance | Main risk and mitigation |
| --- | --- | --- |
| B1 | At 1500 × 1100, fronts, named reference, diagram, active decision and target summary appear without scrolling past repeated headers. Empty catalogue works. Switching panel/task/mode retains draft/history/face/edge; selecting a group does not apply. At 390 px/200% zoom, list and active decision remain keyboard reachable. | Moving retained forms remounts them or creates two drafts. Keep existing owners mounted or deliberately extract one controller; assert exact draft and scope before/after transitions. |
| B2 | Four identical three-field changes display one summary plus four inspectable occurrences. Differing before-values and explicit clearing remain obvious. Exact source/candidate/scope/pin change invalidates confirmation. Failed Apply retains applied document and draft. | Visual grouping mistaken for manufacturing equivalence or an exception hidden. Group only review text, label members; use original review rows for all Apply decisions. |
| C1 | Legacy schema parses unchanged through explicit migration. Unknown attributes stay unknown; no supplier facts inferred. A higher entry version cannot overwrite an old pin; same-version content/evidence conflict rejected. New metadata survives applied save/load and LC detail without dropping identity. | Strict parsers, fingerprints or PDF text handling break. Version the contract, add migration fixtures and unsupported-character handling, compare old saved output before rollout. |
| C2 | Empty/one/multiple/no-compatible/provisional/supplied-verification states all work. Exact codes/known facets distinguish equal-looking variants. Product choice stages only; cancelled picker preserves previous draft; every target stock/thickness checked on review. | “Compatible” misread as approved or a thickness picker changes geometry. State check scope; no approval badge without service; stock-changing choice routes to separate engineering decision. |
| D1 | Physical edge set remains identical across A/B × four turns and signed/mirrored frames. Unknown/none/specified tested independently. Two selected edges yield only two edge fields. Explicit 3-of-4 scope preserves excluded front and its pins. Mixed-frame review blocks atomically. | Screen-side copying treats mirrored edges as the same. Use mapper-returned physical keys; require individual review for differing frames until a separate mapping contract is validated. |
| P1 | Modified-width/depth/height/count + applied properties + pinned versions + profile round-trip to the same regenerated source and IDs. Corrupt/future/oversized envelopes, blocked storage and missing pins cause no partial replacement. Legacy partial saves are not guessed into new geometry. | False “saved project” promise or overwritten current work. Validate candidate fully before commit; keep previous snapshot and explicit replacement confirmation. |
| P2 | Unapplied grain/edge text, per-panel scope/field mask and Advanced edits recover as drafts against original bindings. Confirmation never recovers as checked; stale recovery cannot apply/export. Reload never overwrites newer applied records silently. | Stale draft auto-merges or unexpected recovery leaks between projects. Bind recovery by project ID + source + applied-document fingerprint; compare and ask, never auto-apply. |
| E1 | Every grouped card can reveal all underlying diagnostics; count scope is named. Selecting issue opens correct ID/physical field. Invalid/stale/unresolved/provisional/hidden/deferred categories remain distinct. | Unsupported checks presented as completed validation. Map existing codes only; keep hardware, loads/stability and approval limitations visible. |
| E2 | Both profiles/projections work. Scope survives unrelated inspection changes. Same captured inputs produce matching browser/PDF vectors; changed inputs cancel old export. Page count and omissions match generated document. Required library references remain resolvable if pages hidden. | Short pack silently drops semantic coverage. Reconcile 87/26 requirements and explicit omissions/20 deferrals; do not meet page targets by merging provisional parts or shrinking printed text. |
| F | Chest entry states actual depth/order and preliminary status. Recent jobs only after full save works. Legacy presets migrate via reviewed import without erasing originals. Prototype/account/export claims match working routes. | Scope expands into generic Describe/authentication. Start only supported chest; keep integrations and permissions separate. |

## Current save/recovery audit

There is **no full furniture project save**. This is a product dependency, not missing helper text alone.

| Data / action | Current implementation and exact limit |
| --- | --- |
| Furniture dimensions/configuration | Four `inputs` in [FurniturePreview](../src/components/furniture/FurniturePreview.tsx) override a fresh demo specification before generation. Not saved by the panel-property key. Construction/default engine assumptions must also be versioned for reproducible future reload. |
| Applied properties | [PanelManufacturingEditor](../src/components/furniture/PanelManufacturingEditor.tsx) explicitly saves `{schemaVersion:1, properties, syntheticExample}` to `draftelm.panel-manufacturing.v1`. Disabled for stale source or pending panel drafts. Contains source bindings and pinned definition snapshots, not source design inputs. |
| Library collection | Separate `draftelm.manufacturing-catalogue.v1` Save/Load. Version merge includes known pins and rejects conflicting immutable definitions. Project/company scope is local owner metadata. Unused new entries are not preserved by a property save. |
| Legacy edging proposals | Separate `draftelm.edging-presets.v1`, managed in [PanelPropertyForm](../src/components/furniture/PanelPropertyForm.tsx). Distinct replacement semantics; no silent migration to verified library versions. |
| Drawing preferences | [preferences](../src/drawings/preferences.ts) uses `draftelm.drawing-preferences.v1`, current envelope/profile schema 3 with supported earlier migrations. Saves profile/presentation only, not geometry or manufacturing drafts. |
| Pending form work | Retained visited forms preserve panel draft/history, selected edge and unfinished authoring during normal session navigation. Guided field mask/scope/review are component state. None is durable crash/reload recovery. |
| Selection and views | Shared active occurrence, mode, workspace, camera/movement, per-panel A/B/turn and selected sheet are session presentation state. Per-panel orientation can affect requested MP presentation but is not a geometry change. |
| Leaving/loading/reset | Existing `ConfirmProjectAction` protects explicit replacements; native unload guard and ordinary-link interception cover pending/unsaved applied panel data. Browser-history navigation/crashes are not full recovery. **Dimensions alone are not included in that guard's dirty condition.** |
| Source changed | Draft/applied bindings remain tied to old context. Existing validation withholds dependent drawings/export. Explicit carry-forward rebases compatible applied data as provisional and discloses discarded draft sessions. No automatic approval transfer. |

The single browser key per category also means these are not a named multi-project archive. Several saves can reflect different moments; they do not form an atomic project transaction. A locally stored properties-only document cannot prove or reconstruct which cabinet dimensions produced it. Loading it against a different cabinet must remain stale rather than guessing the geometry from panel sizes.

### Proposed full-project envelope — contract before implementation

This is a design, not an existing `ProjectState` type or a request to duplicate engine geometry. Prefer a small furniture-specific session owner, reusing current domain serializers/validators. Do not reuse the mechanical prototype's [ProjectContext](../src/state/ProjectContext.tsx) as if it already held furniture state.

| Envelope section | Required contents and recovery policy |
| --- | --- |
| Identity/version | Furniture project ID/name, envelope schema version, application/engine recipe version, saved time and snapshot fingerprint. These establish local provenance, not authentication/approval. Reject unsupported future schemas visibly. |
| Engineering source | Complete supported furniture specification/input values and construction/default recipe identity. Preserve invalid typed design input separately if supported; invalid input cannot generate a supposedly current manufacturing export. Do not store a second editable geometry/BOM. |
| Applied manufacturing | Existing source-bound document, its schema/resolver version and synthetic provenance. Keep occurrence/face/edge IDs and verification data exactly. |
| Catalogue | Active collection/namespace plus every applied pinned snapshot and version, including older pins. The self-contained snapshots stay authoritative for applied records; latest library version never substitutes automatically. |
| Output | Current profile/base profile and supported projection/company fields/output choices. Future explicit export scope distinct from active inspection. Store enough per-panel face/turn to restore reproducible requested MP presentation. |
| Presentation | Optional workspace/task, named selection, displayed faces/turns. Reconcile deleted IDs safely. Camera/movement can default if not included; disclose the boundary rather than imply all transient state is saved. |
| Draft recovery | Separate schema/version and original source/applied fingerprints, per-occurrence pending draft, physical selected edge(s), proposal reference/targets/field mask, unfinished authoring if supported. Never serialise review consent as approval or replay an Apply command. Undo history can remain session-only if explicitly excluded. |
| Learning provenance | Synthetic applied state and, if supported, pre-example restoration snapshot. If restoration snapshot is absent, disclose the exact fallback instead of claiming complete undo. |

Recommended priority: **P1 saves complete applied projects first; P2 adds explicit pending-draft recovery.** During P1, if pending work is unsupported, Save must offer Apply reviewed changes, restore/discard explicitly, or Stay. It must never silently omit drafts under an unqualified “Everything saved” status. A clearly labelled Save applied snapshot is acceptable with a separate pending-work warning. Autosave, if added in P2, writes recovery candidates only, never applied specifications or release records.

### Safe restore sequence

1. Read into a candidate transaction; impose size/schema limits. Parse and migrate without overwriting current state or legacy keys.
2. Recreate the engineering specification with the saved recipe/version; generate once through the current supported engine. Compare saved revision/source snapshots with the regenerated source. A changed engine recipe is a compatibility/review event, not an excuse to rewrite old bindings.
3. Parse the applied document/catalogue/profile using existing validators and compare pinned definitions. Check all occurrence/face/edge bindings. Report missing/deleted IDs, dimensions/orientation differences and conflicting versions.
4. If fully compatible, show candidate name/source/save scope and replace the project only after required replacement consent. Restore presentation separately, defaulting invalid selections harmlessly. Drawings are regenerated, not trusted cached outputs.
5. If geometry/properties are incompatible, keep current work intact; offer inspection of the candidate or the established provisional carry-forward path. Do not make “best effort” partial application the default. Preserve original saved data for recovery.
6. If draft recovery exists, offer Recover drafts / Inspect differences / Discard recovery. Validate against original bindings; invalidate all proposal confirmations. A recovered stale draft stays non-applicable until reviewed.
7. On storage/quota/corruption/future-version failure, retain current session and previous known-good snapshot; report what failed and how to retry/export supported backup. A downloadable project backup is a separate delivery choice until implemented, not a current button.

Recommended storage implementation at P1: one validated envelope written as one local record per project plus a previous known-good record; do not claim the four current keys save atomically. Decide browser-only versus explicit downloadable file after size/recovery tests. Cloud accounts, concurrent editors, permissions and revocation require a separate design.

## Catalogue and company-data dependencies

The immediate UX can use current local records. Exact product browsing needs clear supplied data and schema decisions; approved company reuse needs authority beyond local labels.

| Dependency | Required decision / owner | Until available |
| --- | --- | --- |
| Exact material identity | Manufacturer/product/range/type/decor identifiers versus display labels; supplied nominal thickness and stock binding. Product owner + manufacturer with developer schema proposal. | Preserve current codes/names; missing facets say Not specified. No invented supplier dictionary or oak default. |
| Edge product | Exact product/type/material/decor/thickness and evidence of compatibility where actually supplied. | Generic banding stays incomplete; no inferred board/tape match or processing allowance. |
| Source/status | Keep unassigned/provisional/supplied verification. Define future authenticated company approval, reviewer authority, policy and revocation separately. | “Company” is namespace metadata; supplied verified records never become approved occurrences. |
| Version migration | Optional metadata and exact variant identity must have explicit schema and immutable-entry migration rules. | Do not edit old pins or derive a new variant from presentation-only labels. |
| Group exceptions | Agree default exclude-versus-overwrite and how field-level exceptions enter one review. | Current exact scope/field review and explicit conflicts remain; no automatic inheritance claim. |
| Future matching/fittings | Physical sheet/process data, ordering, allowances, runner rules and authoritative evidence. | Direction/matching requirements remain separate; hardware unverified; no finished sizes, drilling, nesting or release. |

## Regression and verification plan for implementation stages

This audit changed documentation/evidence only, so it did **not** rerun TypeScript, lint, the 831-test baseline or a production build. Future source milestones must run appropriate checks and report new results rather than copy historical counts.

| Check layer | Existing seam to reuse | Required evidence for future source changes |
| --- | --- | --- |
| Pure engineering | [furniture tests](../tests/furniture.test.ts), [component measurements](../tests/componentDimensions.test.ts), [functional context](../tests/functionalContext.test.ts) | Reference 29/87/26 plus 20 deferrals, exact BOM IDs/quantities/revision; widths 900/1000/1100 and supported drawer-count/height combinations. No new engine formulas in UX work. |
| Manufacturing semantics | [guided tests](../tests/guidedManufacturing.test.ts), [workflow](../tests/manufacturingWorkflow.test.ts), [libraries](../tests/manufacturingLibraries.test.ts), [foundation](../tests/panelManufacturing.test.ts) | Unknown versus explicit none, per-field preservation, immutable pins, provisional isolation, equal blanks/different finishes, all A/B/turn mappings, signed/mirrored conflicts, stale/forged review refusal. |
| Interaction | [guided Chrome script](../scripts/check-guided-manufacturing.mjs), [workspace script](../scripts/check-furniture-workspaces.mjs) | Exact proposal/applied distinction, group/reference/scope ownership, mode/navigation retention, pending-target replacement, local save/load limits, keyboard/narrow/zoom/no-WebGL. Add meaningful new paths, not duplicated implementation assertions. |
| Persistence | Reuse existing parsers and profile migration fixtures; add P1/P2-specific fixtures when implemented | Round trips, engine recipe mismatch, corrupt/future records, missing/conflicting pins, denied/quota storage, rollback, stale drafts and no implicit Apply. |
| Drawing/export | [profiles](../tests/drawingProfiles.test.ts), [drawing package](../tests/drawingPackage.test.ts), browser SVG/PDF captured-input checks | Both profiles/projections; unchanged inputs give semantically identical vector output; export scope independent from inspection after E2; stale in-flight export cancelled; printed text/lineweights preserved. |
| Delivery | TypeScript, lint, automated suite, Webpack production build | Run after source changes. Perform Chrome checks against the finished build, not while `.next` is being rebuilt. Inspect representative A3 PDF at actual paper dimensions when output changes. |

### Workshop usability acceptance, not yet measured

Use three to five furniture workshop users who did not build the interface. Give them a four-front task with supplied labelled sample records, one deliberate different front treatment and one unknown requirement. Ask them to find the exact board/band product, explain the targets and preserved exception, make the visual proposal, confirm Apply and explain what local save will recover. Record assistance, incorrect selections, unresolved-item interpretation and completion time; compare B1/B2 against this captured baseline. No target percentage or “easier than competitor” claim is warranted before results.

## Definition of done and audit delivery

For every source milestone, report visible changes, preserved capabilities, test/build/browser results, old/new output behaviour and remaining unknowns. Do not commit or push automatically. Keep `manufacturingReady=false`, `complianceVerified=false`, unverified hardware out of approved purchasing, nominal dimensions unchanged and no fictitious materials/process/approval data. Do not add AI integrations, CAD import, CNC or a full drawing editor to these UX slices.

This documentation milestone delivers three new Markdown documents and **14 newly captured PNGs plus one capture manifest** in [ux-audit-5ux5a](ux-audit-5ux5a/). Captures include the nine requested desktop tasks plus empty-library, separate review confirmation, expanded output settings, mobile and stale-source evidence. All desktop images share the same dimensions. The local 19-page research PDF was accessed and left unchanged. Application source, models, dependencies and tests remain unchanged; no full build/test rerun or new PDF parity claim is made.
