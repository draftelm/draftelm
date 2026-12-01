# Purpose-based drawings and export — Phase 5UX.5D.2

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

Manufacturing → Drawings & PDF now starts with **Workshop**, **Detailed Engineering** and **Custom**, an exact generated contents list and one **Generate draft PDF** action. Settings remain available through Customise / Advanced. The application continues to generate preliminary documentation, not manufacturing release or company approval.

## Actual capability audit

The existing `generateDrawingDocument` assembles the sheets. `plotSheet` supplies the same paper-millimetre vector primitives to `SheetPreview` and `exportDrawingPDF`. This phase does not change those generators, the paper layout, fonts or engineering calculations.

| Existing output | Actual implemented capability |
| --- | --- |
| General assembly | Front, top, right and parallel isometric views; first/third-angle presentation; existing visible-edge or diagnostic wireframe mode; supported balloons and scoped parts lists, including continuations when required. |
| Assembly sheets | Exploded overall assembly, drawer subassembly groups and carcass subassembly, using the existing explicit scope and repetition checks. A reused subassembly drawing is not manufacturing interchangeability approval. |
| Sections and dimensions | Existing contextual section A–A/detail B, contextual functional relationship sheets or isolated-edge diagnostics, nominal component drawings and linked thickness dimensions. Unsupported/deferred relationships remain disclosed. |
| Panel manufacturing | Existing exact physical-occurrence maps, compact notes or detailed property tables/continuations; physical A/B/rotation, grain and edge keys; only applied specifications. |
| Schedules and legends | Existing nominal BOM/cutting-list projection or ten-field manufacturing schedule when manufacturing input is bound; optional unverified hardware allowance schedule; legends for actual referenced pinned catalogue definitions. Pagination follows real content. |
| Presentation | Existing A4/A3/A2/A1 landscape, projection, workshop/engineering templates, title/company fields, numbering/revision and assembly annotations. Existing supplied profile line-weight/extension references are preserved. This phase adds no new company template editor. |
| Export and printing | Downloadable vector PDF and browser SVG preview. Print the downloaded PDF at Actual size / 100%; scaling changes physical drawing scale. No separate new print engine, standalone SVG-download control, CSV, STEP, DWG, DXF or CNC exporter is introduced. |

`DrawingDocument.specificationRevision` is the canonical engineering revision. `profile.numbering.revision` is the customer's drawing revision. Full-project file `provenance.savedRevision` counts explicit project downloads. These are separate concepts; generating a PDF changes none of them and does not save the project.

## Packages and precise contents

| Choice | Version-1 content policy | Deliberate exclusions |
| --- | --- | --- |
| Workshop | All four GA projections; exploded, drawer and carcass assembly sheets; nominal component drawings; compact property maps/notes for all applied edited panels; printed manufacturing schedule; grain/face/edge keys; legends when referenced definitions exist. | Contextual sections and functional-detail sheets, unverified hardware allowance sheets, detailed property tables. Internally reconciled relationships and all original engineering information remain intact. |
| Detailed Engineering | Same assembly and component content, plus contextual sections, contextual functional details, detailed property maps/tables and unverified hardware allowances. Same all-edited property scope. | No company release, verified cutting allowances, finished-size calculation or approved purchasing documents. Source-dependent sheets/legends are absent when there is no corresponding supported content. |
| Custom | Keeps the current literal contents and exposes every existing supported sheet/presentation control. Selecting Custom alone does not reset content or change the preset's scope. | Exactly the disabled content, dependencies and absence of source records shown beside the generated list. An empty/invalid output is withheld. |

The reference **900 × 850 × 500 mm, four-drawer** cabinet with default unapplied manufacturing properties and A3 third-angle presentation generates:

- **Workshop: 11 sheets**: GA, EA, DS, CS, CP-001…003, MS-001…004.
- **Detailed Engineering: 15 sheets**: GA, EA, DS, CS, SC, FC-001…002, CP-001…003, MS-001…004, HW.
- **Original application configuration: 16 sheets**, retained as Custom with its historical selected-panel property map.

These are fixture examples, not fixed UI counts or targets. Applied edits, scope, pin legends, longer notes, paper size, supported source variation and pagination can change the actual count. The interface reads every subject, number, page dimension and ordered sheet directly from the current `DrawingDocument.sheets`. It lists continuations as real sheets. No estimate is shown as an exact count. All pages remain accessible through both contents links and the existing sheet selector.

The original profiles remain in Drawing settings → Drawing profile; Reset to profile defaults is confirmed and restores their original defaults. An existing project opens with its original profile, without automatically selecting or applying either new recipe. The original 16-sheet reference fixtures are not overwritten. New explicit ordered-sheet fixtures live in `tests/fixtures/purpose-drawing-packages-v1.json`.

## Configuration and scope

`src/drawings/outputPackages.ts` is a small presentation adapter. It clones a current `DrawingProfile`, applies a deterministic version-1 contents recipe and calls the existing generator. It preserves title block, company, paper/projection, numbering, annotations, presentation overrides, inert extension references and `hardwarePurchasing: approved-only`.

The existing profile ID carries the package recipe:

| Profile ID | Meaning |
| --- | --- |
| `draftelm-workshop-v1` | Workshop contents recipe and all-applied-edited panel property scope. |
| `draftelm-detailed-v1` | Detailed Engineering contents recipe and the same property scope. |
| `draftelm-custom-v1` | Custom derived from one of these packages; literal supported settings retained. |
| Existing profile IDs | Original/saved literal settings and historical selected/selected-and-edited behavior. Displayed as Custom. |

The named label is used only when both its ID and complete contents match its recipe. Object-key ordering is immaterial. Editing settings marks a named package Custom. Choosing Workshop or Detailed Engineering explicitly reapplies its contents policy, rather than silently retaining incompatible custom sheet choices. Other ordinary company/custom profile IDs remain supported. Unknown future versions in the reserved `draftelm-workshop/detailed/custom-v…` namespace reject explicitly; they are not guessed or replayed through a newer recipe.

For the new package IDs, `selected-and-edited` is presented as **All applied edited panels**: `requestedPanelIds` is empty and the existing engine selects edited occurrences through its unchanged `panelPresentationFingerprint` comparison with the source defaults. No equal-looking occurrences are merged. Their saved physical face/rotation settings are provided together. Unrelated inspection does not change this package scope. Custom can explicitly choose **Selected panel only**, which follows the exact shared inspected occurrence; that dependency is visible in the scope control and actual generated list.

Old profiles preserve their exact selected or selected-and-edited behavior, including their original active-panel request. Choosing Custom on an old profile preserves its ID, fields and historical scope. There is no new competing export-selection store, cached drawing authority or new engineering property. The preview's current sheet and disclosures are session UI state.

## Applied state, issues and safe navigation

The owner remains `PanelManufacturingEditor`. `DrawingPanel` receives its applied document, current source, drawing settings and physical panel views. Pending forms remain mounted and continue to own their drafts, scope, undo and Apply review. A visible pending count states that PDF and preview use applied values only. Package switching, sheet browsing and PDF generation never call Apply.

`DrawingReview` reuses `createManufacturingReview` from Phase 5UX.5D.1:

- Existing error-severity diagnostics are **engineering blockers**. Invalid/stale source or applied bindings withhold the package/PDF and exact editor actions.
- Existing provisional-property and source warnings are **unverified / provisional source** information. Populated catalogue records never confer approval.
- Existing unresolved supported manufacturing fields are **specifications to review**. They are not automatically geometry blockers.
- Existing informational evidence and optional matching/additional requirements remain **informational notes**, unless the domain actually reports an error.

The summary explicitly covers project evidence, including information whose property sheets are excluded from this particular package. It does not imply hidden unresolved information is resolved or every review item is printed. All original evidence codes/messages/physical paths and engineering revision remain expandable.

Exact physical actions use the same material/grain/edge/face/finish path adapter and navigation proof as Schedule. The owner rechecks engineering revision, applied fingerprint and source-evidence fingerprint before selecting a panel and focusing the existing editor. Unknown paths and project-wide facts use source/panel context. Multi-panel issues require an explicit named occurrence; no representative is selected arbitrarily. Opposite-face navigation retains the existing explicit face-choice policy and never flips automatically.

Sheet links use only actual `manufacturingComponentId` or viewport component references found in the generated document. They are labelled **Sheets referencing this panel**. A general-assembly reference does not imply a field-specific issue is depicted or diagnosed there. Customers choose the sheet; it becomes the current preview and receives keyboard focus. Where no direct reference exists, the interface says so and offers the safe manufacturing review destination. There is no fabricated issue-to-section map.

## Revision, preliminary markings and exports

Generation remains synchronous and deterministic from one source/profile/applied-input snapshot. The exact sheet list and preview regenerate together when those inputs change. A PDF captures that complete document. The existing latest-document/unmount guard rejects an obsolete in-flight export after package, source, properties, scope or preferences change, including Open/New replacement. It never combines pages from two documents.

Every generated sheet retains `PRELIMINARY - NOT FOR MANUFACTURE`. PDF metadata identifies preliminary nominal geometry and unverified compliance. `manufacturingReady=false`, `complianceVerified=false`, zero approved purchasing hardware and the existing synthetic-example markings remain enforced. Generating an unblocked draft PDF is not production release.

Project saving is a separate operation, with the existing project name/unsaved indicator in the project bar. Drawing settings and applied edits dirty that full-project state. The Drawings workspace explains that generating a PDF neither saves the job nor commits pending edits. There is no autosave claim or new release authority.

## Save/Open and compatibility

The portable project schema remains **v1**, drawing profile schema **3**, local drawing-preference envelope **3**. Package identity uses the existing profile ID and its literal contents. No new project fields, guessed legacy migration or geometry snapshots are added.

Save captures the package profile with all existing engineering state, pins, drawing settings and physical views. Optional draft recovery stays in its existing separate uncommitted section. Open validates the whole candidate through existing parsers before confirmed replacement. It restores the package and regenerates its sheets. Bad JSON, newer project schemas, unsupported future recipe IDs, stale/missing pins/identities and unsafe recovery preserve the current job. Older valid full-project v1 files retain their literal previous output as Custom.

Local drawing preferences retain new package IDs so an explicit Save/Load of those preferences does not lose recipe/scope semantics. Legacy profiles still use their historical `custom-furniture-workshop` / `custom-engineering` preference names. Preference saving remains separate from full-project saving.

## Screenshots and usability

The pre-purpose interaction is retained in [the earlier drawing audit screenshot](ux-audit-5ux5a/10-drawings.png). Current captures are actual production Chrome interactions with isolated, explicitly synthetic test values:

| Capture | What to inspect |
| --- | --- |
| [Original configuration](ux-5ux5d2/original-configuration.png) | Existing 16-sheet configuration remains available as Custom in the new interface. |
| [Workshop desktop](ux-5ux5d2/workshop-desktop.png) | Package selection, clear Generate action and exact 11-sheet contents beside it. |
| [Detailed Engineering desktop](ux-5ux5d2/detailed-desktop.png) | Richer 15-sheet output, same shared generator and controls. |
| [Smaller desktop](ux-5ux5d2/package-smaller-desktop.png) | 1280px package workflow without page-wide overflow. |
| [390px mobile](ux-5ux5d2/package-mobile.png) | Stacked cards/action, applied-only draft notice, actual multi-role 13-sheet count. |
| [Drawing review](ux-5ux5d2/drawing-review-issues.png) | Real grouped evidence with exact occurrence actions and referenced-sheet access. |
| [Focused editor](ux-5ux5d2/focused-editor.png) | Existing Basic grain control, preserved draft/scope and checked review. |
| [Stale source](ux-5ux5d2/stale-drawing-source.png) | Withheld package and safe generic review after a geometry change. |
| [Mobile sheet navigation](ux-5ux5d2/mobile-sheet-preview.png) | Keyboard-selected actual drawing preview. |

Native radio buttons support arrow-key package selection. Native disclosures and buttons are keyboard accessible; contents/issue sheet actions focus the preview heading. At desktop widths cards and exact contents sit together. On mobile they stack; paper drawings deliberately scroll inside their own container rather than shrinking printed text or widening the page.

## Verification

`tests/drawingPurposes.test.ts` covers package round trips, literal preferences, preserved source/company/revision settings, version checks, original vectors, explicit new fixtures, different drawer counts, exact quantity/measurement/relationship coverage, independent edited scope, physical views, sheet references, issue proof invalidation, stale/empty rejection and actual preliminary PDF page counts/markings.

`scripts/check-drawing-packages.mjs` checks the production UI, real PDF/project downloads, original PDF vector-stream parity, all package choices and actual ordered contents, exclusions, Custom settings, old/new/invalid file behavior, local preferences, focused issue/sheet navigation, pending values and checked scope, stale bindings, applied multi-role specification recovery, inspection-independent scope, mobile/keyboard access and cancellation during a held lazy PDF load.

Run the standalone TypeScript check after the Webpack build finishes; both read generated `.next/types`. Browser checks also use the completed production artifacts. Final results and retained reports are recorded below and in the [combined verification manifest](ux-5ux5d2/verification.json).

## Limits and next milestone

- Documentation is preliminary. There is no company approval, release/sign-off, authenticated reviewer, supplier verification, finished-size or cutting-allowance engine.
- Package paper format and company/annotation preferences are retained when choosing a recipe. Exact pages can increase for long data, applied occurrences or different paper sizes; there is no promised maximum page count.
- New all-edited scope is the existing engine's presentation-fingerprint policy. An unedited default panel has its nominal component drawing and schedule row; it does not acquire a separate property map merely by inspection. Custom selected-only remains available.
- Original configurations deliberately retain their historical inspection dependency until the customer explicitly chooses a new package. Opening an old project does not silently change its output.
- Sheet association is component-reference navigation, not semantic diagnosis of a particular edge/finish in a particular section. Project-wide/hardware evidence may offer only generic review.
- Arbitrary per-occurrence export subsets are deferred. New Custom supports the existing exact selected panel or all applied edited panels; original profiles retain their previous selected-and-edited option.
- Mobile requires vertical scrolling and horizontal scrolling within paper preview; lengthy exact contents/evidence have bounded scroll regions. No workshop-user study, large-job virtualisation or print-dialog automation is claimed.
- Current vector fonts retain the existing unsupported-character export rejection. No font substitution or PDF redesign occurs in this phase.
- Old application releases do not understand the new recipe scope adapter; backward opening of newly created package files in older binaries is not promised. Current validation explicitly rejects unsupported future reserved recipe versions.

Recommended next milestone: a measured workshop review with several furniture makers, covering whether they can identify nominal versus production dimensions, find exact parts, explain exclusions and choose a useful package without help. Use that evidence to refine density and documentation scope before designing a separate verified release process.

## Delivery files

| Area | Files |
| --- | --- |
| Versioned presentation recipes, actual exclusions and exact sheet-reference adapter | `src/drawings/outputPackages.ts` |
| Package cards, live exact contents, one draft PDF action and focused sheet preview | `src/components/drawings/DrawingPanel.tsx` |
| Evidence-backed review and existing editor navigation | `src/components/drawings/DrawingReview.tsx`, `src/components/furniture/PanelManufacturingEditor.tsx` |
| Preserved existing controls, truthful new/legacy scope labels | `src/components/drawings/DrawingSettings.tsx` |
| Reserved recipe IDs/version rejection, local preference identity preservation | `src/drawings/types.ts`, `src/drawings/profiles.ts`, `src/drawings/preferences.ts` |
| Pure regression and explicit new output fixtures | `tests/drawingPurposes.test.ts`, `tests/fixtures/purpose-drawing-packages-v1.json` |
| New production Chrome workflow | `scripts/check-drawing-packages.mjs` |
| Existing Chrome regressions, action-label update only | `scripts/check-furniture-workspaces.mjs`, `scripts/check-project-recovery.mjs`, `scripts/check-intelligent-schedule.mjs`, `scripts/check-all-group-manufacturing.mjs`, `scripts/check-compact-manufacturing.mjs`, `scripts/check-guided-manufacturing.mjs` |
| Documentation and compatibility notices | This document; `Docs/intelligent-manufacturing-schedule.md`, `Docs/draftelm-interface-blueprint.md`, `Docs/ux-redesign-execution-plan.md`, `Docs/project-file-format.md`, `Docs/project-save-recovery.md` |
| Evidence | Selected screenshots and combined verification manifest in `Docs/ux-5ux5d2/` |

No geometry/BOM/manufacturing resolver, Apply business logic, project-file envelope, `generateDrawingDocument`, sheet renderer or PDF drawing engine was modified. No commits or pushes were performed.

## Final verification report

- **1,053 automated tests passed** (1,029 baseline plus 24 package cases). Standalone TypeScript, ESLint and the Webpack production build passed.
- **56 production Chrome check groups passed**: 8 new package groups, 14 workspace, 8 recovery, 6 all-component, 6 Schedule, 8 guided and 6 compact groups. No assertion thresholds were loosened; existing scripts changed only the PDF action label.
- All **16 original SVG sheets and 16 A3 PDF vector/text streams matched** the previous phase. The new version-1 recipes have separate fixtures: Workshop 11 sheets and Detailed Engineering 15 for the default unedited reference. Applied two-role Workshop output grew to 13 actual sheets, as displayed.
- Real schema-v1 downloads restored all three choices, original configurations, Custom projection/contents, multi-role applied specifications and an optional pending draft. Recovered draft text stayed outside applied records and PDF. Original catalogue-pin, per-occurrence exception and multi-draft recovery regressions also passed.
- Drawing issue links focused the exact existing Basic grain control; retained Advanced values, a three-panel scope and checked review consent survived. Actual referenced-sheet links focused the preview. The Schedule regression additionally rechecked material/edge/face/finish focus in both modes.
- Changed source bindings withheld package/field actions and offered generic review. A changed package during a held PDF import cancelled the obsolete export with **zero downloads**. Existing source-change and Open-during-export cancellation regressions passed.
- Desktop 1500px, smaller desktop 1280px, mobile 390px and keyboard package/sheet navigation passed. Nine selected production screenshots are retained alongside the manifest. All tests use isolated synthetic data; there is no supplier or production approval claim.
- The reference retains **29 physical panels / 87 nominal measurements / 26 core relationships**, reconciled BOM and variants, pinned versions, physical face/edge identities, preliminary markings, false readiness/compliance and unverified hardware excluded from approved purchasing.

The [manifest](ux-5ux5d2/verification.json) contains the actual production build ID and all seven suite reports. Real project files and PDFs remain under the listed temporary artifact directories. No commits or pushes were performed.


## Phase 5D.5C.2 stage information

Workshop, Detailed Engineering and Custom use the same applied dimension source. Workshop includes concise finished/prepared/calculated initial blank and essential build-up/preparation requirements without repeating full provenance. Detailed retains existing engineering content and adds complete supported rule/profile/source and occurrence/variant inspection. Selected-and-edited named packages also include exact applied process members; no process-only occurrence is silently omitted. Custom keeps its actual selection and supported output-purpose controls.

The historical 12 Workshop / 17 Detailed / 16 Custom checkpoint remains preserved. Current counts depend on applied scope and readable schedule/property continuations; actual old/new counts and reasons are in [5D.5C.2](5d5c2-manufacturing-output-integration.md) and its validation receipt. No redundant geometry is added to meet a count. Principal dimensions remain design/finished geometry, unknown stages are unresolved and every output remains preliminary. Customer output is excluded from these changes.
