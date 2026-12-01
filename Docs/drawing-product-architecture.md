# Drawing product architecture — after Phase 5UX.9C.1

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

**Current gate:** [5UX.9C.1 Manufacturing corrections](5ux9c1-manufacturing-drawing-corrections.md) awaits product-owner visual acceptance before Phase 5UX.10A. Historical handoffs below are superseded by the final 9C.1 section.

29 November 2026. Original 8B product proposal, updated through the [5UX.9A audience foundation](5ux9a-drawing-audience-architecture.md) and implemented [5UX.9B Customer generation](5ux9b-customer-drawing-generation.md). Phase 5UX.9C deliberately improves Manufacturing presentation under the revised invariant regression policy; original outputs remain preserved as baseline evidence. Historical wireframes and review proposals below are explicitly future designs where they exceed the implemented boundary.

## Two audiences, one authoritative project

Drawings has two primary categories: **Customer Drawings** and **Manufacturing Drawings**. Each consumes the same captured furniture specification/engineering revision and current applied manufacturing document, with their exact catalogue pins. A customer approval is an appearance/layout review of that captured revision; it is never manufacturing approval. Neither category reads unapplied property drafts or viewer-only movement.

Current Drawing Review has explicit Customer Drawings and Manufacturing Drawings navigation. Manufacturing retains Workshop, Detailed Engineering and Custom. Customer generates CD-001 Product presentation, CD-002 Overall arrangement and CD-003 Interior configuration, with real colour/monochrome vector preview and PDF, A3/A4, sheet selection, bounded text metadata/notes and indicative role colours. Applied-source inspection remains available. Status is fixed Design proposal — Not for manufacture; no formal acceptance or logo upload exists. Audience is session-only; explicit optional versioned Customer preferences are persisted under project schema v1. The new reader opens older files; older closed-shape readers may reject this additive extension. The original review wireframe below remains a future proposal.

| Aspect | Customer Drawings — implemented unless stated | Manufacturing Drawings — retain and develop |
| --- | --- | --- |
| Primary task | Explain and review design/appearance/layout | Communicate assembly and component requirements |
| Default presentation | Restrained colour, readable overall dimensions, plain language | Existing vector technical presentation, part references, explicit source/evidence state |
| Views | Front, side, plan, relevant interior views; optional 3D presentation | GA, root/subassemblies, exploded views, individual parts, sections and details |
| Dimensions | Authoritative nominal overall envelope; annotate status and carcass vs front projection | Existing nominal GA/component/functional dimensions; verified dimensions/tolerances only when available from authorised engineering data |
| Materials/appearance | Applied material/finish facts; provisional/unspecified labels; colour is indicative | Material codes, physical grain/sense, faces, edge treatment, finish and pinned versions |
| Parts and schedules | Small readable key only when useful; no dense production tables by default | Original BOM links, occurrence/variant identities, ten-field manufacturing schedule, library legend, scope/coverage diagnostics |
| Status | Design proposal — Not for manufacture today; authenticated sent/reviewed/change-requested records remain future | Draft / Preliminary today; future release only through separate authenticated engineering/document control |
| Exclusions | No production stamp, machine operations, inferred tolerances, assurance that a colour swatch represents real stock | No approved cuts/hardware/machining/tolerances inferred from populated fields or a standards-looking border |

Current model dimensions include a 900 × 850 × 500 mm reference carcass; closed fronts project a further 18 mm. Current Customer overall depth derives from the actual closed physical-panel envelope and identifies its nominal meaning. Do not relabel carcass depth as finished overall depth.

## Original Customer Drawings wireframe

```text
┌ Drawings   [Customer Drawings] [Manufacturing Drawings]                 ┐
│ Chest of drawers · engineering revision [Details] · Draft design       │
├─────────────────┬─────────────────────────────────┬────────────────────┤
│ PRESENTATION    │ [Fit page] [−] [Zoom] [+]        │ CUSTOMER REVIEW    │
│ Front           │                                 │ Not submitted      │
│ Side            │      Colour front + side        │ Reviewed revision  │
│ Plan            │      Overall dimensions         │ —                  │
│ Interior        │                                 │ [Prepare review]   │
│ Optional 3D [ ] │      Plan / relevant interior    │ Appearance notes   │
│                 │                                 │ Provisional board  │
│ [Page settings] │      title / revision / purpose │ Indicative colour  │
├─────────────────┴─────────────────────────────────┴────────────────────┤
│ Design review only · not for manufacture          [Export customer PDF]│
└────────────────────────────────────────────────────────────────────────┘
```

Front/side/plan are labels for appropriately generated orthographic views, not copied raster thumbnails. Relevant interior views need a deliberate supported visibility/cut policy; hiding panels in the live viewer must not silently decide drawing contents. Optional 3D is a generated presentation of the same source, independent of the viewer's exploded/manual offsets.

Review status is future state, not a current schema-v1 field. Until a durable authorised review store/schema extension is designed, the UI must not pretend that a local status button records an authenticated customer decision. An eventual record captures project ID, engineering revision, applied fingerprint, category/output recipe version, reviewed view/part scope, output hash, customer comment, actor/authority and timestamp. A relevant source/output change makes that review historic rather than valid for the new package. Keep comments distinct from design requirements until explicitly reviewed and applied.

## Original Manufacturing Drawings wireframe

```text
┌ Drawings   [Customer Drawings] [Manufacturing Drawings]                 ┐
│ [Workshop] [Detailed Engineering] [Custom]      Preliminary             │
├──────────────────┬───────────────────────────────┬─────────────────────┤
│ SHEETS           │ [Fit page] [Fit width] [Zoom]  │ REVIEW / SELECTED   │
│ GA Assembly      │                               │ Exact sheet + part  │
│ EA Exploded      │       Vector paper viewport   │ BOM reference       │
│ DS Drawer        │                               │ Applied requirements│
│ CS Carcass       │       Dimensions / balloons   │ Missing/provisional │
│ CP Parts         │       sections / details      │ [Edit requirement]  │
│ MP Requirements  │                               │ [Engineering checks]│
│ MS Schedule      │       title + revision        │ [Inspect in 3D]     │
│ [Content & scope]│                               │ [Drawing settings]  │
├──────────────────┴───────────────────────────────┴─────────────────────┤
│ Applied values only · not for manufacture            [Export draft PDF]│
└────────────────────────────────────────────────────────────────────────┘
```

Workshop retains its concise technical recipe; Detailed Engineering retains additional functional/section/hardware-allowance content; Custom retains all supported inclusion and scope settings. Keep the recipe, rendering profile/template, paper format and approval status as distinct concepts. A recipe switch does not approve the project or increment the engineering revision.

## Reuse map

| Existing component/domain | Existing capability to reuse | Future adaptation boundary |
| --- | --- | --- |
| [`DrawingPanel`](../src/components/drawings/DrawingPanel.tsx) | Validated generation, selected sheet, package overview, current-document guard during export | Add audience selection without creating separate project specifications; retain current rendering path |
| [`DrawingReviewWorkspace`](../src/components/drawings/DrawingReviewWorkspace.tsx) | Large drawing review, compact/expanded linked model, responsive drawing/model switch | May become a workspace shell; keep retained model and focus return |
| [`DrawingViewport`](../src/components/drawings/DrawingViewport.tsx) / `SheetPreview` | SVG vector preview, paper fit/width, 25–400% manual zoom, pointer/keyboard pan/zoom/help | Audience uses same viewport; screen zoom is not paper scale |
| [`outputPackages`](../src/drawings/outputPackages.ts) | Versioned Workshop/Detailed/Custom recipes; explicit legacy vs package property scope | Manufacturing recipes stay unchanged in shell-only work; new customer recipes get separate identifiers |
| [`generate`](../src/drawings/generate.ts), projections and planning modules | Authoritative geometry, source-linked semantic dimensions, section/detail planning | Reuse valid semantic plans; customer interior/colour views need new explicit plans and original layout |
| [`style`](../src/drawings/style.ts), layout/composition, plot | Shared paper-mm primitives, semantic stroke roles, fitted content | Add customer style/layout only in engine phase; do not recolour manufacturing primitives globally |
| [`manufacturing`](../src/drawings/manufacturing.ts), annotations, catalogue legend | Physical maps/notes, grain/face/edge keys, pinned definitions and printed schedule | Continue treating requirements as evidence-bound supplements to geometry; no automatic cutting deductions |
| [`DrawingSettings`](../src/components/drawings/DrawingSettings.tsx), profiles/preferences | A4–A1 landscape, projection, annotations, content/scope, title/numbering metadata, preference migration | Relocate settings; no silent reset/migration of original saved configurations |
| [`DrawingReview`](../src/components/drawings/DrawingReview.tsx), reconciliation/validation | Relevant issue navigation, source proof, coverage/omission/visibility/layout diagnostics | Keep actionable blockers visible; details can be optional |
| [`pdf`](../src/drawings/pdf.ts) | Vector PDF from validated common primitives; unsupported-character refusal | Same export protection; colour/fonts and any additional primitive need deliberate implementation/testing |

The current SVG/PDF pipeline is a better foundation than making screenshots of the WebGL model into technical drawings. A future optional customer 3D image still needs revision/scope binding and truthful indicative appearance labels; do not let it replace manufacturing vector geometry or introduce a second active WebGL context.

## Reference-output freeze

Preserve all existing **16 reference outputs** through shell/navigation/editor relocation. Current fresh runtime evidence confirms Custom 16, Workshop 11 and Detailed Engineering 15 sheets for the reference input; the [capture report](ux-5ux8b/live/audit.json) stores the exact sheet labels/IDs and hashes of all sixteen Custom SVG previews, plus a sixteen-page [draft PDF](ux-5ux8b/live/reference-custom-draft.pdf).

The user requirement to preserve sixteen outputs refers to the existing reference package, not a promise that every configurable package always contains sixteen pages. Pins, notes, edits, paper format and scope can alter output. Historical regression scripts already compare sixteen reference SVG strings and decoded PDF vector/text streams (PDF creation metadata is not byte-stable); retain that stronger comparison for future source changes. This audit captured new evidence but did not rerun every historical Chrome comparison suite or adopt new drawing fixtures.

Do not change default style constants, plan coverage, numbering, sheet order, package scope, selected-panel fallback behavior or saved preferences merely to draw the new navigation. Preserve all legacy Custom semantics until explicitly migrated. Named package output is independent of incidental inspected-panel changes unless Custom explicitly selects a panel; legacy saved profiles can retain selected-panel behavior. A panel shortcut must report an unavailable sheet honestly and must not add it silently.

## Common revision and export contract

Future category generation should capture a single immutable input bundle containing project identity, furniture specification + engineering revision, applied manufacturing fingerprint and catalogue pins, drawing recipe/profile version, explicit content scope and evidence status. Both categories derive from that bundle; the audience changes presentation and selected content, not the underlying engineering values. Do not treat a user-entered drawing revision string or downloaded-file counter as the authoritative engineering revision.

Revalidate before generating and again before handing off a PDF. If an authoritative input changes during export, cancel and request a regenerated package. Pending drafts remain excluded and clearly counted. Manual XYZ movement, automatic explosion, camera framing, layers and drawer demonstrations do not enter that input bundle; an exploded **drawing** uses its authoritative drawing explosion planner, not animated display coordinates.

Today `projectFile` strictly validates schema v1 and explicitly permits optional `manufacturing.drawing.customer` preferences with their own strict schemaVersion 1 parser. Older project files remain supported and omit this field until edited. Earlier application binaries may reject new files containing it; forward compatibility is not claimed. No generated geometry, audience or approval is persisted there. Durable review records still require a separate identity/storage/schema design. All current readiness/compliance flags remain false.

## Verified dimensions and future technical documentation

Manufacturing views may eventually show verified finished/cutting sizes, datum-based tolerances, verified hardware and machining only from a separately implemented and validated engineering contract. Missing values stay Not specified; no universal tolerance is inferred from nominal decimal precision. Current bracket/fixing anchors, runner envelopes, hardware allowances and reference dimension completeness are insufficient for drilling/toolpaths or production release.

Apply the [standards verification plan](standards/drawing-standard-register.md) to licensed sources before choosing technical conventions. The current lineweights, lettering, layout and defaults are candidate company conventions. Neither current nor proposed output claims BS 8888 conformity. Review and release roles, numbering policy, retention, inspection and change control need separate owner/engineering decisions.

## Acceptance for a future audience phase

1. First deliver audience navigation using the unchanged Manufacturing path; Customer is clearly unavailable until its engine path is implemented. Existing sixteen reference vectors/PDF streams remain equal in that slice.
2. Introduce explicit customer view plans and original colour layouts, each source-linked to the same captured revision; overall/interior dimensions have known meaning and missing evidence stays visible.
3. Verify source equality across categories, no draft/viewer-offset leakage, stale export cancellation, independent human/customer review status and consistent revision labels.
4. Add durable review persistence only with a reviewed schema/service contract. Customer design review never enables manufacturing release or hardware purchasing.
5. Validate print scale, monochrome legibility, text/font limitations, responsive navigation, keyboard focus and the single live WebGL context. Change manufacturing reference fixtures only in an explicitly agreed engine change, with old compatibility evidence retained.


## Historical 5UX.9A boundary and 9B handoff

[Actual architecture, field availability, tests and implementation requirements](5ux9a-drawing-audience-architecture.md) supersede the proposal's shell status. Both audience surfaces use the same root result and applied document. The new `DrawingSourceBindingV1` captures revision/applied/evidence/pin provenance without geometry or drafts. Future `CustomerDrawingConfigurationV1` and `CustomerDesignReviewV1` types describe requirements, not implemented authoring, external parsers or persistence.

Manufacturing surfaces remain mounted so package/settings/selected sheet/zoom survive audience visits. Exact panel requests force Manufacturing and retain existing individual/grouped/unavailable semantics. The original document export guard remains; audience changes additionally invalidate an in-flight export intent, including changing back before completion. Selecting an audience does not save, apply or approve anything.

9B must implement bounded configuration, original Customer page/view plans, nominal closed-envelope dimensions, explicit indicative appearance and interior/optional 3D policies, colour/font-capable vector/PDF output and full source/configuration revalidation. Current role colours and inert branding IDs are not verified materials or resolved assets. Durable review requires a separate identity/storage/schema decision. Manufacturing templates and original reference fixtures remain frozen unless a deliberate later engine change is reviewed. Licensed standards assessment remains pending; no conformity is claimed.


## Implemented 5UX.9B boundary and historical 9C handoff

The [9B report](5ux9b-customer-drawing-generation.md) remains the Customer implementation authority. Separate Customer types, strict preferences, source-derived filled projections/layouts and colour PDF writer live in `src/drawings/customer/`. They reuse authoritative panels, existing source binding, projection/visibility utilities, text wrapping, paper units and the existing vector viewer. Manufacturing sheet definitions, SVG primitives, numbering and PDF writer were untouched by 9B. Exact original reference SVG/PDF streams were its regression requirements; the deliberate 9C presentation policy below supersedes that visual freeze.

Customer CD-001 uses fitted isometric presentation, actual applied material/face-finish facts and honest indicative colours. CD-002 uses three source projections at one real printed scale and the nominal closed envelope, including represented fronts. CD-003 is an explicit omission-based cutaway retaining closed positions, not a claimed drawer extension. All views retain exact physical identities and provenance. Long CD-001 content continues onto real numbered pages. No editable furniture geometry, verified colour, tolerance, hardware travel or finished/cutting size is inferred.

Customer and Manufacturing receive the same current applied source. Pending fields and viewer transforms are excluded; stale bindings withhold generation/export. Customer PDF validates captured inputs and exact entities, attaches full source/configuration/view provenance and cancels an asynchronous download on source/configuration/audience-intent change. Human drawing revision remains distinct from engineering revision, file-save revision and approval.

Customer text branding, notes, selected sheets, paper and indicative colours are portable through an explicit optional v1 preferences extension. Browser-local Manufacturing preference reset/load preserves these fields under the existing shared drawing-settings owner. No approval or logo service is hidden behind the new controls. Customer design proposal export does not save the project or approve production.

Phase 9C should deliberately assess Manufacturing presentation against retained baseline outputs, including original line/text/layout/dimension hierarchy, component mapping, source/revision information and licensed standards verification. Any intended technical vector/text change needs reviewed regression evidence rather than automatic fixture replacement. Keep Customer and Manufacturing layout policy separate. Formal customer review, broader fonts/appearance assets and additional products/views require their own scoped follow-up work.

## Implemented Phase 5UX.9C — Manufacturing presentation

The owner-authorised [9C presentation phase](5ux9c-manufacturing-drawing-presentation.md) deliberately supersedes the earlier visual-output freeze **for this engine phase**. Sixteen original SVG/PDF outputs are retained as before evidence. The current regression contract preserves exact engineering source/occurrence/measurement/relationship/BOM/property/revision/pin information while recording every intentional presentation change and adopting separately reviewed presentation fixtures.

`presentation.ts` owns original physical region/lettering/paper tokens and explicit Manufacturing numeric formatting. `titleBlock.ts` draws the shared original document block; `projectionSymbol.ts` builds its convention-dependent schematic. `plotSheet` remains the single Manufacturing primitive renderer used by SVG/PDF. Existing source projection, section, component/functional planning, physical property mapping and presentation-only explosion remain authoritative. No independent Manufacturing renderer or editable geometry owner was introduced.

Fresh Manufacturing workflows use first-angle real view placement; saved third-angle choices remain valid. Both conventions switch actual view arrangement, printed label and schematic consistently. GA layout allocates width from the real envelope and enlarges reference supports to 1:10 without changing values. Common note/headline spacing and table hierarchy are improved; short-span dimension text receives extension-line clearance. Complete schedule rows are balanced over the existing page count without changing order, ten-field content or quantities. Existing A4 isolated-edge detail layouts use additional readable rows/pages where necessary.

`metadataValidation.ts` strengthens the shared source boundary with printed project/company/fields/revision/number/total/format/status checks. `presentationValidation.ts` adds conservative print-review diagnostics and an actual-font physical PDF-page bound gate. These are presentation safeguards, not release authority. Exact current source guards, asynchronous export cancellation, package recipes and exact component navigation retain their existing owners.

Customer engine/types/preferences/PDF writer, project parser, application viewers and workspace components are unchanged by 9C. Original Customer fixtures remain acceptance requirements. The original Manufacturing sheet membership/order remains 11 Workshop / 15 Detailed / 16 reference Custom; other source/paper counts are reported in the phase evidence. A4–A1 were already implemented; A0 is a dimensional architecture reference only. The [internal policy](standards/draftelm-drawing-presentation-policy.md) distinguishes implemented conventions from licensed verification still pending.

## Phase 5UX.9C.1 — corrected Manufacturing presentation and information selection

The [corrections report](5ux9c1-manufacturing-drawing-corrections.md) supersedes the earlier 9C handoff. Customer generation, persistence, UI and authoritative furniture/manufacturing owners remain unchanged. `planning/explosion.ts` now preserves physical parallel-layer order; root scenes reserve a fitted 14 mm paper annotation gap between rigid groups and carcass. Expected internal-group concealment remains explicitly identified and is distinct from unintended overlap or insufficient printed clearance.

GA reserves its top-right list before arranging aligned supporting projections. Large lists use AP continuations, retaining readable text. Shared GA/assembly/component sheets now carry useful purpose-specific notes. `informationPolicy.ts` classifies existing numerical information and supplies a concise Workshop WR register and detailed ED source/diagnostic/auxiliary-reference register. Register content is independently reconstructed at the render/export boundary. Shared IDs/values and engineering revision remain identical; printed audience headers and bound profile IDs distinguish editions. WR/ED prefixes identify their own information purpose, while existing sequential numbering follows actual document order.

Reference package counts change **11/15/16 → 12/17/16** (Workshop/Detailed/Custom), for one WR and two ED pages. Custom still uses literal selected contents and exact selected-panel navigation. Existing schedule requirements, physical maps, catalogue/variant semantics, draft isolation and readiness/purchasing exclusions remain intact. Original fixtures and 9C evidence are retained; corrected presentation gets a separate fixture and concise gallery. Owner visual acceptance of this phase precedes Phase 5UX.10A.


## Phase 5D.5C.2 manufacturing dimension integration

Manufacturing input captures applied project identity and process configuration. Generation derives the shared applied projection and binds it with rows and stage-labelled component information. SVG and PDF consume the same bound document; validation recomputes its applied stages and rejects altered results. Principal geometry remains the supported finished envelope; prepared/initial blank notes never replace original design dimensions.

Workshop uses concise stage/process/essential edge-preparation notes; Detailed includes per-edge, pin, provenance and exact occurrence/variant evidence in readable tables/continuations. Custom retains its selections. Printed legacy cut-size terminology is migrated to nominal/design geometry. Historical 9C.1 correction fixtures remain preserved; a separate reviewed 5D.5C.2 fixture records intentional output changes. Customer drawing code, fixtures and process-information exclusion remain unchanged. [Details and actual counts](5d5c2-manufacturing-output-integration.md).
