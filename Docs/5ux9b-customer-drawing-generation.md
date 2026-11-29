# Phase 5UX.9B — Professional Customer Drawing generation

28–29 November 2026. Customer presentation documents now generate from the real applied project. Manufacturing templates, numbering, calculation engines and original fixtures remain unchanged. No commit or push.

[Visual evidence and PDFs](ux-5ux9b/index.html) · [generated source/view manifests](ux-5ux9b/generated/manifest.json) · [feature preservation](ux-5ux9b/feature-coverage.json) · [validation](ux-5ux9b/validation/README.md).

## Baseline and repository safety

The actual inherited working tree contained uncommitted 8B–9A work on HEAD `0af93f1`. Initial Git status and hashes of 1,644 existing files were captured before implementation. Fresh baseline: **1,109 tests passed**. Eight matching production before screenshots record Manufacturing and the old Customer availability surface at 1590×990, 1440×900, 1024×768 and 390×844. All sixteen reference SVG strings, decoded PDF content streams and the 11/15-page named packages were captured before replacing the existing production build.

Read the requested 9A report, drawing architecture, standards register, purpose packages, preservation matrix, C3 report and roadmap; inspected their actual source, projection/visibility helpers, renderers, persistence, source guards and fixtures. No reset, discard, dependency installation, original Manufacturing fixture update, commit or push. The integrity audit records 1,638 initial files unchanged, six intentional existing-file edits (three source files and three requested documents), no missing initial files, and no drift across 184 build inputs. All 27 existing furniture/manufacturing files, 54 drawing-domain files and 38 existing test/fixture files remain unchanged. Thirty of 32 original command/state definitions are identical; the two intentional changes preserve Customer settings during Manufacturing profile replacement/load. Earlier phase evidence and unfinished work are retained.

## What actually generates

| Identifier | Actual generated content | Geometry/presentation policy |
| --- | --- | --- |
| **CD-001 Product presentation** | Large filled colour isometric, real configuration/count, closed envelope and carcass dimensions, applied materials/finishes, customer/company/project metadata and optional notes | Original Customer layout. Isometric is fitted and explicitly **not a measuring view**. Colours are representative or user-indicative; they are not supplier textures |
| **CD-002 Overall arrangement** | Front, right-side and plan views; actual nominal closed width/height/depth; clear projection and printed scale labels | Third-angle arrangement. All three views share the same selected paper-mm/model-mm scale. No inferred tolerances or finished/cutting sizes |
| **CD-003 Interior configuration** | Real drawer boxes and nominal box-envelope summaries, actual drawer count and explicit cutaway explanation | Omit the top/right carcass panels, decorative fronts and right drawer walls. Retain every remaining panel's original closed position. No invented opening travel, hardware or runner geometry |

The default package is three A3 landscape pages. A4 has its own bounded layout and smaller readable orthographic scale; the reference package also fits three pages. Selecting sheets produces only those families in stable CD-001/002/003 order. Long material records or notes continue on explicitly numbered `CD-001-C01`, etc.; actual page totals include continuations. Nothing is silently truncated to preserve a nominal three-page count. Very large metadata or interior summaries that cannot fit the supported layout withhold generation with an actionable explanation.

## Authoritative dimensions and view generation

`generateCustomerDrawings` receives the same root **FurnitureResult** and current applied **PanelManufacturingDocument** used by Manufacturing. Existing `drawingSourceBinding` validates geometry, applied binding, source evidence and exact catalogue versions. No editable geometry or separate source store is introduced.

Closed external dimensions use min/max world-space bounds of **all represented physical panels**. Carcass dimensions use the actual carcass assembly panel bounds. For the unchanged reference these independently derive **900 W × 850 H × 518 D mm** and **900 × 850 × 500 mm**, respectively. These are nominal represented envelopes, not verified finished dimensions. Future projecting components will affect this envelope only if they are real panels represented in the authoritative model; unsupported hardware extents are not added.

Drawer count and box extents derive from actual assemblies and their physical panels. Decorative fronts are excluded from box-envelope measurements. Tests and exported evidence also cover 720×740×430 mm with three drawers, 1100×1120×620 mm with five drawers, fractional dimensions and supported inset-front/back-clearance construction changes. The three-/five-drawer external depths are derived as 448/638 mm for those actual overlay configurations, rather than using a universal depth allowance.

Existing `projectPoint`, orthographic/isometric visible-edge generation, bounds, camera direction, paper units and text wrapping are reused. A Customer-only visible-face routine subtracts analytic axis-aligned box shadows along the existing projection rays. Its fill fragments retain exact component IDs; existing proven visible lines supply the outlines. Same-face fragments share compound paths, eliminating false hairline seams during PDF rasterisation. An independent existing ray-visibility function checks the new faces in tests. This is presentation geometry only; no construction, manufacturing allowance or physical-edge calculation changes.

Viewer explosion, drawer movement, camera, hidden live layers and screen zoom are absent from the generation contract. CD-003 uses its own explicit omission list. The linked model remains an independent inspection view with one retained WebGL Canvas. Zooming or moving it never changes a Customer sheet, Manufacturing sheet or printed scale.

## Material, finish and colour truth

Material/finish summaries read **applied** occurrence records and pinned catalogue definitions. They include supplied manufacturer/product/range/type/decor/SKU facts and manufacturer codes where present, descriptive appearance, face A/B finish, and provisional/unassigned/supplied-verification status. Equal presentation summaries may share a readable role heading while retaining every exact occurrence ID in the document. This is not a declaration of interchangeable manufacturing groups.

The default solid palette is original DRAFTELM presentation styling: carcass `#d5c7b2`, fronts `#91aaa6`, interiors `#e5dac6`, with illustrative face shading. Every sheet, including a standalone arrangement/interior or continuation, prints its own appearance qualification. CD-001 additionally states that the representative colour is not a verified product match. User-chosen role colours are explicitly **indicative**. Applied descriptions and supplier names are never converted into inferred RGB values. No supplier texture, image or exact match is invented. Monochrome converts the entire generated document, including text and rules, to greyscale.

## Drawing Review, source and export behaviour

Customer and Manufacturing remain the two primary audience tabs in the existing Drawing Review. Customer now contains actual sheet checkboxes, A3/A4, colour/monochrome, bounded metadata, notes, indicative colours, applied-source/material inspection, real automatic preview/Refresh, page navigation and **Download Customer PDF**. The source inspection introduced in 9A is retained under Applied source & material summaries → Exact source references; it is no longer an availability-only page.

Desktop keeps settings in a separately scrolling 280 px column. At widths below 1100 px, Customer settings and Return to preview switch between full-width settings and the large reader. Close/Done and export/page controls remain accessible. No general workspace redesign was undertaken. The only compact-model correction scopes minimum-width/overflow, non-wrapping column layout, intrinsic status/action flex sizes and floating-tool width to the existing drawing-linked pane; Model Tools remain non-modal and do not change Canvas dimensions.

The existing `DrawingViewport` supplies Fit page/width, 25–400% manual zoom, pointer/keyboard pan and help to either actual sheet renderer. Fit page may be below 25% on a small screen, as before. Each retained viewport now has a unique zoom-label ID. Manufacturing still uses its original `SheetPreview` and viewer maths.

The generated Customer document binds schema/recipe, project identity, current engineering/applied/evidence/pin provenance, paper/sheets/metadata/colours and exact vector entities. Input and output fingerprints detect changed captured inputs/output. Before downloading, the UI checks the latest generated document and the existing audience-intent epoch; source/configuration changes or an audience round trip during asynchronous export cancel the old download. Invalid/stale source withholds preview and PDF instead of displaying the last valid drawing as current. Pending panel drafts are excluded and counted visibly.

`customer/pdf.ts` is a separate **colour vector** writer using existing pdf-lib, MM_TO_PT and text policy. It writes the same Customer polygons, lines and text as SVG, at actual A3/A4 physical sizes, with the actual selected page count. It embeds standard Helvetica/Bold and attaches `DRAFTELM-customer-source.json` containing the exact source binding, preferences, view/occurrence policy and proposal status. The short printed source label is a display checksum, not authority or approval; the attachment preserves the full provenance. Filenames include project identity, Customer-Drawings and the human drawing revision.

Unsupported characters remain intact in the SVG preview and metadata, but block PDF export with a readable explanation rather than silently substituting text. This retains the current standard-font limitation. No temporary WebGL screenshot is used as a drawing. Printing at Actual size / 100% preserves the stated arrangement scale; screen zoom and printer fit-to-page do not establish physical scale.

## Metadata, persistence and compatibility

Supported text branding/metadata: company, project-title override, customer, optional reference, notes and drawing revision. Project identity/name remains owned by the project session; a blank Customer title derives from that name. Company initially derives from the existing company text if supplied. No fictional customer/company is populated; synthetic evidence is explicitly labelled SYNTHETIC. Status is fixed **Design proposal — Not for manufacture**.

Logo upload, branding images/assets, perspective rendering, exact supplier appearance and formal customer acceptance remain deferred. There is no editable approval/status selector, fabricated signature/date, account/permission service or production release. A user revision label is not the engineering revision or a recorded customer decision.

Persistence uses an **explicit additive schema-v1 extension**:

```text
manufacturing.drawing
  profile                 existing Manufacturing profile
  baseProfileId           existing Manufacturing profile identity
  customer?               new strictly parsed CustomerDrawingPreferencesV1
    schemaVersion: 1
    selectedSheets, paper, colourMode
    metadata: title, company, customer, reference, revision, notes
    colours: optional carcass/fronts/interiors hexadecimal values
```

The new reader opens existing v1 files without this optional field and leaves it absent unless preferences are edited. It rejects unsupported versions/keys, empty/duplicate sheet selections, unsafe colours and invalid/unbounded metadata without replacing the current job. No geometry, generated document, source snapshot, PDF, audience choice or approval record is serialized here. Valid restored source is recomputed by the existing project parser and Customer engine. Optional pending manufacturing recovery remains separate and uncommitted. Existing file dirty-state/Save/Open handling naturally captures this owned drawing state.

**Compatibility direction matters:** this is backward compatibility of the new application with older schema-v1 files. Earlier application binaries have a closed drawing-settings shape and may reject a new v1 file containing `customer`; forward compatibility with those binaries is not claimed. Do not delete the field ad hoc to force an older reader to open a file. A formal cross-version distribution/export policy remains future work. No schema-2 migration is implied.

Selecting/resetting a Manufacturing profile and loading browser-local Manufacturing preferences now spread the existing drawing-settings owner, preserving Customer fields. Browser-local preferences still represent Manufacturing profiles; portable Customer settings use Save project. Audience remains session-only. Neither exporting nor selecting an audience applies engineering drafts or saves a job.

## Manufacturing and feature preservation

Original generation, sheet definitions, title blocks, projection algorithms, plot entities, numbering, annotations, package recipes, mapping and Manufacturing PDF writer were not edited. DrawingPanel replaces only the old Customer foundation surface and preserves optional Customer settings in two profile replacement commands. Manufacturing's existing latest-document/audience export protection remains intact.

All sixteen reference Custom SVG strings and decoded PDF vector/text streams are compared with the fresh 9B-before capture; Workshop 11 and Detailed Engineering 15 PDF streams are compared separately. Original Manufacturing fixtures are not updated. Exact panel requests still force Manufacturing, preserve honest individual/grouped/unavailable destinations and return to the originating contextual/Advanced editor. Customer configuration survives that trip. No absent part drawing silently becomes GA.

All 116 inventoried features remain accounted for in the current ledger. Original workspace, seven contextual categories, Basic/full Advanced, all ten schedule fields, BOM/Schedule/Issues, libraries, exact references, physical identities, reviewed commands and recovery remain accessible through their existing owners. Customer source-inspection relocation and new Customer access paths are recorded separately from those 116 pre-existing entries.

Draft → Review changes → Confirm exact scope → Apply to project → Save project remains unchanged. Customer settings never call engineering Apply, broaden a scope, consume pending fields or invalidate consent merely by being viewed. File replacement retains its existing explicit confirmation and resets consent/history as before. Source/specification changes retain the existing invalidation rules. Unfinished product forms survive ordinary audience/workspace visits under their original mounted owners.

## Actual changed files

| Files | Change |
| --- | --- |
| `src/drawings/customer/types.ts`, `preferences.ts` — new | Versioned output/preferences, stable Customer IDs, strict bounded parser, no approval/geometry persistence |
| `src/drawings/customer/surfaces.ts`, `generate.ts` — new | Source-derived filled projections, original three-sheet layouts, actual scales/extents, truthful summaries and continuation pages |
| `src/drawings/customer/pdf.ts` — new | Separate colour vector/text PDF, captured-input/output checks and exact source attachment |
| `src/components/drawings/CustomerDrawingWorkspace.tsx`, `CustomerSheetPreview.tsx`, `customer-drawings.css` — new | Functional Customer settings/viewer/export, safe actual SVG, responsive light layout and narrowly scoped compact-model containment |
| `src/components/drawings/DrawingPanel.tsx` | Mount functional Customer workspace; retain Customer preferences on Manufacturing profile select/reset/load |
| `src/components/drawings/DrawingViewport.tsx` | Typed Customer renderer slot; unique zoom label IDs; existing Manufacturing renderer/view maths retained |
| `src/project/projectFile.ts` | Explicit optional, strictly parsed versioned Customer preferences under existing schema v1 |
| `tests/customerDrawings.test.ts`, `customerDrawingFixtures.ts`, `tests/fixtures/customer-drawings-v1.json` — new | 26 behavioral/regression cases and seven original deterministic Customer presentation fixtures |
| `scripts/check-customer-drawings.mjs`, `verify-customer-drawings.mjs`, `generate-customer-fixtures.mjs` — new | Production Chrome, original Manufacturing comparisons, actual Customer SVG/PDF evidence; fixture writing only via explicit opt-in |
| This report, drawing architecture, preservation matrix, roadmap and `Docs/ux-5ux9b/` | Current access, evidence, compatibility, validation and subsequent boundaries |

The old `CustomerDrawingFoundation` and 9A contract designs remain preserved as historical code/design references; the operational workspace uses the new bounded preferences and output contracts. The future authenticated review contract is not implemented by either.

## Verification and visual acceptance

Fresh baseline **1,109 tests**; final **1,135 tests passed** (26 new Customer cases). TypeScript, lint and Webpack production build passed. The receipts include exact production build identity, browser checks, source/command authority, changed-file hashes and comparison results. The final Webpack build is `hpKMHOAebclzIcii_aj-q`. Production Chrome uses completed Webpack artifacts routed locally, not a development build or a deployed server.

New automated checks cover source extents/non-default drawers/construction, actual-scale projections, independent face visibility, no source mutation, applied product facts/pins, pending isolation, colour semantics, real PDF sizes/pages/provenance, actual font bounds, continuation numbering, selected ordering, stale source, unsupported glyph refusal, old/new v1 persistence and invalid metadata/output refusal. The seven Customer golden cases are new; no Manufacturing golden was regenerated.

Visual acceptance uses **actual SVG sheets and actual exported PDFs**, rasterised by the local macOS CoreGraphics PDF renderer at 144 dpi with PDFKit text extraction. Seven source cases provide 21 generated pages: default A3/A4, three/five drawers, monochrome, metadata and applied synthetic catalogue material. These are linked alongside six real browser downloads (17 additional rendered pages), including configured A4 continuations, a one-page selected arrangement and applied user-indicative colour/catalogue evidence. Each implemented sheet was inspected for proportions, dimension labels, overlaps, footers, page numbering, material/source status and legibility; responsive controls were inspected separately. Initial face-fragment seams and a redundant A4 continuation were corrected before final fixtures/build. Screenshot inspection is not the engineering dimension proof: source-bound unit/visibility/scale tests supply that proof.

The final production Chrome 158 receipt records **29 passed check groups, 97 after screenshots, zero page/hydration, console or network errors**, and all four requested sizes. Eight matching before screenshots are retained. It covers keyboard audiences/zoom/pan, metadata/preferences Save/Open with pending recovery, source invalidation/regeneration, selected sheets, real downloads/page sizes, delayed-export cancellation, applied catalogue summaries, exact Manufacturing request/return, model/tool containment and the preserved inspector's review/Apply/exception/selection workflows. See the validation index for actual counts and limitations; source accounting does not imply that all 116 optional controls were individually reauthored in Chrome.

The engineering regression remains **29 reference physical panels / 87 nominal measurements / 26 functional relationships**, with exact BOM/variant semantics, physical mappings, catalogue pins, reviewed Apply, project persistence and one active WebGL context. `manufacturingReady=false` and zero approved purchasing for unverified hardware remain enforced. No cutting/finished-size calculation, manufacturing allowance, machining, XYZ movement, nesting, CNC or DWG/DXF is added.

## Limitations and Phase 5UX.9C readiness

The current supported product is the existing parametric single-column chest. There is no unsupported assembly/perspective/hardware renderer. Interior is a documented closed-position cutaway, not a validated opening simulation. Appearance is solid illustrative shading; real material samples still establish appearance. Logo assets, formal acceptance, broader fonts, larger Customer paper and arbitrary customer layout authoring are deferred. Long/large configurations may require A3 or shorter metadata; the generator explains unsupported fit rather than clipping or inventing data. Line-based continuation can leave sparse pages or split a paragraph across sheets, as the actual configured A4 export shows. Content is preserved, but paragraph/heading balancing remains a Customer layout refinement; A3 is the recommended presentation default.

No licensed standard was ingested or copied. BS 8888:2020 remains an earlier reference; verification against appropriately licensed BS 8888:2025 and relevant ISO sources remains pending under the [original standards register](standards/drawing-standard-register.md). No conformity, tolerance or datum requirement is claimed. Customer presentation documents are not complete engineering product specifications.

9C can proceed as a **separate deliberate Manufacturing presentation phase**, beginning with retained 16-output baselines and a precise change/compatibility review. Assess original borders/title blocks, line/text hierarchy, projection/scale labels, dimension placement, sections/details, revision/status and licensed verification. Preserve existing geometry, field/scope/source guards, component mapping and Customer regressions. Any intentional Manufacturing vector/text fixture change needs an explicit reviewed rationale; do not regenerate fixtures to conceal a difference. Cutting dimensions remain Phase 5D.5 and cannot be obtained by improving a drawing layout.
