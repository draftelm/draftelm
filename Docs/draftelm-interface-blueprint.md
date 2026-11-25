# DRAFTELM interface redesign blueprint — Phase 5UX.5A

**Phase 5UX.5D.2:** [Purpose-based drawing packages](purpose-based-drawing-packages.md) adds Workshop / Detailed Engineering / Custom, exact generated contents and linked review. Original output remains available; project schema v1 and drawing engines remain unchanged.

**Phase 5UX.5D.1 update:** [Workshop Schedule and issue navigation](intelligent-manufacturing-schedule.md) adds concise role summaries, exact occurrence detail/actions and evidence-backed review links. The original ten-field dataset, manufacturing variants, drawing/PDF engines and project schema v1 remain unchanged. Earlier descriptions of the dense screen table are historical.

**Phase 5UX.5C update:** [Compact manufacturing across all component groups](all-component-manufacturing.md) adds four navigation groups (4 fronts / 4 main carcass / 1 back / 20 box panels), derived role views and role-scoped Basic proposals. Older three-group descriptions below are historical. Physical assemblies, generic reviewed Apply and project schema v1 remain unchanged; older broad draft scopes recover intact and require explicit narrowing in Basic.

**Phase 5UX.5B implementation:** [Compact visual manufacturing](compact-visual-manufacturing.md) now provides the compact panel/scope view, contextual product selection, optional supplied product metadata and condensed field review. Historical descriptions below remain as phase records; full-project recovery and approval services are still future work.

**Proposed, not implemented.** Decisions below respond to the [current browser audit](competitor-ux-gap-analysis.md) and the [19-page research input](DRAFTELM-Competitor-UX-and-Workflow-Study.pdf). The [execution plan](ux-redesign-execution-plan.md) divides them into independently testable changes. Preserve the existing engineering and manufacturing contracts.

## Product promise and mode responsibilities

The everyday experience should answer: **Which parts am I specifying, what exact product or requirement am I proposing, and what will Apply change?** Basic means guided manufacturing, not fewer manufacturing choices. An operator must be able to select an exact supplied board or banding product without becoming a catalogue administrator.

| Task | Basic responsibility | Advanced responsibility | Shared truth / boundary |
| --- | --- | --- | --- |
| Material | Search/select manufacturer, product/range, board type, colour/decor and nominal thickness when supplied. Show exact code and missing facts. | Author precise supported material/stock metadata, codes, source and version; inspect compatibility. | Same pinned catalogue definition and occurrence material. Stock replacement is a separate engineering change; a picker cannot resize the panel. |
| Edging | Choose exact product, treatment type, supplied material/decor and nominal thickness; select physical edges visually. Unknown and No treatment remain separate. | Individual-edge specifications, process references, custom values and source details. | Same physical edge IDs, draft and reviewed field commands. No cutting deductions or finished-size calculation. |
| Face / finish | Choose A/B requirement and exact supplied finish; More details for acceptance criteria/source. | Independent appearance/visibility/reverse flags, detailed good-face criteria and finish/process references. | Camera visibility never creates a good-face requirement. Opposite faces remain independent. |
| Grain | Arrows relative to displayed panel, with unknown/non-directional choices; explicit matching request only if needed. | Local direction/sense, stock constraints and matching group/registration. | Shared local coordinates. Orientation alone never establishes continuous matching or sheet feasibility. |
| Scope / exceptions | Named parts, visible proposed scope, changed fields and preserved exceptions; explicit review then Apply. | Exact IDs, individual overrides and existing explicit all-fields bulk operation. | Basic must not secretly call the all-fields Advanced copy. |
| Status / evidence | Short source/status badge and contextual More details. Actionable unresolved items. | Full supplied evidence, binding/version details and exact diagnostics. | Supplied verification is not company approval; neither mode grants release authority. |

Advanced is a precise inspection/override task surface, not Basic with all cards expanded. It opens in the same occurrence, face, edge and draft context. Editing code/process details must not require restarting a guided wizard. Mode changes have no authority meaning; an authorised override service does not yet exist.

## Original screen hierarchy

Retain working Design and Manufacturing navigation. Add Review and Export only when their slices work; do not add dead stage buttons. A small supported Start entry can precede Design later. Natural-language Describe remains future work.

```text
Furniture project shell
  Project name/reference · current source status · exact save/recovery status
  Design | Manufacturing | Review (later) | Export (later)

  Design
    Four supported size/count inputs + depth convention
    Central assembly · named selection · optional inspection tools

  Manufacturing
    Setup | Schedule | Drawings & PDF (retain until later destinations work)
    Role/part rail · assembly locator / selected-panel view · contextual decision
    Persistent proposal scope + Review changes action

  Review (later)
    Implemented issues grouped by task/part · affected model/drawing
    Full source/coverage details · approval unavailable explanation

  Export (later)
    Purpose preset · explicit output scope · included/omitted pages
    Preliminary vector PDF preview/download

  Supporting destinations
    Project recovery · Libraries · Drawing/company presentation setup
```

The header status says “Preliminary — not approved for manufacture”. A short issue summary can be expanded; it must not hide invalid/stale source or imply that completed cards mean safety approval. Full readiness verification remains outside this UX redesign.

### Desktop wireframe — proposed Manufacturing setup

Target 1440–1600 px desktop, with a useful first view at 1500 × 1100. Sizes below are layout targets, not required engineering drawing scales. This is an original task composition, not a reproduction of the report's panel arrangement.

```text
+--------------------------------------------------------------------------+
| DRAFTELM  Chest reference   Preliminary / source current   Save status     |
| Design   [Manufacturing]   (future Review / Export when implemented)       |
+------------------+----------------------------------+--------------------+
| PANELS           | Inspecting: Bottom drawer front  | PROPOSAL           |
| Fronts (4)       | Assembly locator | Panel A/B      | Board              |
|   Bottom front   |                                  | [Selected product] |
|   Front above    |       enlarged panel face        | Change · Details   |
|   ...            |     named physical edges         |                    |
| Carcass (5)      |     selected edges / grain       | Edging / Face      |
| Drawer boxes(20) |                                  | Grain / Finish     |
|                  | Face A | Face B | rotate         | One open decision  |
+------------------+----------------------------------+--------------------+
| Needs information: Board grade · 4 fronts   [Open relevant decision]       |
| Proposed: material + 2 physical edges · Targets: 4 fronts · 1 exception    |
| [Undo draft] [Restore applied]                  [Review changes]          |
+--------------------------------------------------------------------------+
```

Keep the relevant diagram, decision and scope visible together. Avoid a second page header above every nested task. The part rail changes the inspected occurrence; it does not silently reset the proposal's explicit target set. A compact assembly locator gives cabinet position without requiring the full WebGL scene twice. Reuse the existing renderer where appropriate and preserve its camera lifetime if it moves between tasks.

The current guide is per-reference occurrence. In the first layout slice, retain that ownership and label it: **“Proposal from bottom front; target 4 drawer fronts.”** If selecting another reference opens its retained draft, say so and show its own scope; do not imply one cross-reference group draft already exists. A future explicit “Use this panel as proposal source” can change reference only through a guarded action.

### Responsive and accessible behaviour

| Width / input | Proposed behaviour and acceptance target |
| --- | --- |
| At least 1280 px | Three useful regions, compact shell and visible scope action. Main board/edge task and diagram fit the first 1100 px-high view. Avoid independent nested scrolling for every card. |
| 768–1279 px | Collapsible part rail; diagram and active decision share two columns when readable. Selection breadcrumb and scope remain visible. |
| 390 px / mobile | Part selector opens a labelled sheet/list; diagram above one active decision; bottom Review strip respects safe area and keyboard. Do not place all context text before the active control. Full ten-column table remains available, plus screen row summaries. |
| Keyboard / assistive tools | Preserve tab semantics, named edges, Enter/Space, focus return, Escape cancellation and non-WebGL list access. Add a named edge list for multi-select; face flip/rotation announces the new display without moving treatments. Product picker is a labelled dialog with usable result focus and no focus on hidden retained forms. |
| Zoom / motion / colour | Test 200% zoom, long names, focus visibility, reduced motion and explicit text/icons for status/treatment. Colour alone cannot distinguish proposed/applied, unknown/none or provisional/verified. |

The audit's 390 px capture had no whole-page horizontal overflow, but its 4,161 px page length is not proof of a good mobile task flow. New acceptance should evaluate reaching decisions and review, not width alone.

## Contextual exact-product selection

Clicking Board or Edging opens one contextual picker. Keep the selected group, engineering stock/thickness and proposal status visible. Display only supplied facets: manufacturer → product/range → type → colour/decor → nominal thickness; allow search by recorded code/name. Do not force every facet if a record lacks it, or derive manufacturer/decor by parsing a free-text name.

A result identifies **one version of one exact recorded variant**. Show name, known code, type, decor, nominal thickness, source/status and More details. Thumbnails are optional supplied visual aids; they never prove material identity, colour match or approval. Keep the selected result visible after closing. “Use in proposal” stages the choice; it is not Apply and not Save.

Current [CatalogueDefinition](../src/manufacturing/catalogue.ts) stores stock ID, namespaced manufacturer/supplier codes, optional thickness/grade/appearance/orientation and treatment/process fields. It does not have all required structured product facets, sheet formats, stock availability or compatibility links. A future versioned optional metadata contract must address those facts before the UI promises filters. Existing strict parsers/pins must migrate explicitly; do not add unvalidated keys or mutate version 1 definitions in place.

| Picker / application state | Required presentation | Allowed action / engineering effect |
| --- | --- | --- |
| No company catalogue | “No company records loaded.” Explain local libraries; offer continue unresolved or create a provisional supplied record. No fake result cards. | No product selected by default. Existing no-preset workflow continues. Company review requests remain explanatory until a real queue exists. |
| One compatible result | Show its full known identity and why it meets the implemented stock/thickness checks. | User chooses it explicitly; do not auto-apply. “Compatible” is limited to those checks, not finish/tape/structural approval. |
| Multiple compatible products | Facets and results with exact codes/versions; unknown facets labelled. Show selected result, never silently substitute the first. | One explicit version staged. No unsupported cheapest/best/approved ranking. |
| No compatible result | Show source stock/thickness constraint and excluded-result reasons. Retain prior selection/draft. | Leave unresolved, supply a suitable record or request a separate engineering stock change. Do not change dimensions in the picker. |
| Provisional / supplied verification | Show provisional reason or “Supplied verification — approval not established”; source and evidence under More details. | May propose under current rules, occurrence remains provisional. A future approved badge needs authenticated authority and policy; currently unavailable. |
| Missing tape compatibility | “Board/tape compatibility not established.” Show exact known product/type/thickness and unknowns separately. | Can stage a provisional requirement; no “matching/approved tape” claim from colour or name alone. |
| Conflicting panel treatments | Side-by-side differing applied values and pending target drafts, by named panel/edge. | Default proposed exception handling should preserve differences by exclusion; exact excluded IDs/fields must appear in review. Overwrite requires an explicit re-review. |
| Partial group application | “3 of 4 fronts targeted; top front excluded”, plus exact fields/edges and reason. | This is an intentional reviewed subset. Apply is atomic for that subset; never apply the successful rows of a blocked four-panel review silently. |
| Stale geometry / source / catalogue review | Persistent warning, last valid proposal visible read-only, precise changed-source explanation. | Invalidate review/confirmation; withhold dependent export. Rebase/reset/load only through existing explicit review/replacement boundaries. |
| Apply failed or blocked | Explain the specific target/field and preserve current applied document and pending draft. | No success toast, no partial commit. Offer narrow scope, correct choice or individual Advanced review, then generate a new review. |

“Preserve differences by exclusion” is a proposed UX policy, **not current automatic exception inheritance**. The existing field-mask command applies selected fields to all checked targets and discloses differences. To preserve different fields on different occurrences, the next scope-planning adapter must prepare explicit compatible target sets, then one complete review for the intended transaction; do not chain invisible partial applies.

## Visual face and edge decisions

Reuse [PanelFaceDiagram](../src/components/furniture/PanelFaceDiagram.tsx), [topology](../src/manufacturing/topology.ts) and [panelFaceView](../src/manufacturing/panelView.ts). A/B are neutral physical faces. The diagram's Top/Bottom/Left/Right describe the current face/turn; E1–E4 or exact IDs are available under More details and in traceability. They are not four permanent world directions.

In the inspected B/90° front, displayed Left was `v-min` / E3, Top was `u-max` / E2, Bottom was `u-min` / E1 and Right was `v-max` / E4. This is an example from one actual frame, not a universal hardcoded lookup. The mapper uses signed local axes and outward face normals. Store the returned physical edge key; never store the word “Left”. Keep selected physical edges through flips/turns and recalculate labels. Cross-occurrence grain/face/edge copying remains blocked when signed frames differ until a reviewed mapping exists.

For multiple edges, add a UI-only set of physical edge keys and a keyboard list. Selecting two edges plus one product produces two existing edge fields, not a new generic “all visible edges” property. Before Apply show the affected edge count and every physical target. Unknown edges remain unknown. A no-treatment decision is explicit, not the absence of a coloured strip. Drawings continue to receive only applied source-bound properties.

## Four-front journey: present capabilities and proposed improvements

This is a realistic shop workflow **conditional on the shop supplying actual catalogue records**. The current reference has no real approved company board/tape products. No manufacturer, SKU, oak decor, treatment thickness or approval is supplied by this blueprint. The audit used synthetic records only to demonstrate existing mechanics.

| Step | What the operator does | Already works | Redesign / data still required |
| --- | --- | --- | --- |
| Before A | Open the 900 × 850 × 500 mm carcass, four-drawer reference. Confirm 518 mm closed panel depth and bottom-to-top drawer numbering. | Four inputs, valid source, 29 panels and live model. | Clearer dimension/order presentation; complete reopen is not available. |
| A Group | Choose Drawer fronts; inspect the bottom front and verify four targets. | Stable four-member group and reference occurrence selector. | Persistent named scope/locator instead of separated selectors. |
| B Board | Choose a shop-supplied exact board variant compatible with the source stock/18 mm front thickness. Read its actual code/decor/status. | Existing library record selection and immutable version staging. | Structured facets/exact-product browser. If empty, stop product selection honestly or continue unresolved. Different stock/thickness requires separate engineering work. |
| C Edge product | Select the exact supplied edge-banding product, type and nominal thickness; inspect unknown compatibility/process facts. | Versioned treatment records; precise Advanced fields; Basic preset selection. | Contextual full-product Basic picker and metadata. No verified tape compatibility or allowance calculation exists. |
| D Physical edges | Click the required edges on the displayed face, inspect the opposite face if needed. | One selected physical edge at a time; each can be staged, preserving prior fields. | Multi-edge gesture and concise affected-edge preview. Do not select all four by default. |
| E Face / grain | State which physical face needs appearance, the acceptance requirement if known and explicit grain direction. Leave unresolved items unknown. | A/B, quality text, grain arrows, finishes and exact Advanced overrides. | More concise contextual presentation. Continuous matching is a separate unverified requirement, not a result of choosing the same arrows. |
| F Review | Read affected names/count, old/new values, preserved fields/exceptions, pins, provisional facts and revision compatibility. Exclude any intentional exception explicitly. | Complete per-ID field review, before/after, conflicts, source check and confirmation. | Group identical review text visually; default exception-preserving scope policy still needs implementation. |
| G Apply | Confirm exact scope/fields and Apply to current project. | Atomic validated field-specific Apply; schedule/MP/LC update from applied data. Source identities/BOM preserved. | Keep explicit proposal/applied/save status beside the action. No automatic local save or release. |
| Afterwards | Review schedule and drawings; save the supported applied properties and library separately if needed. | Ten-field schedule, vector preview/PDF, current local saves; stale export rejection. | Full-project recovery, purpose presets and separate Review/Export stages are later. |

If the company supplies no records today, the complete honest current journey is: open reference → choose fronts → continue without preset → propose grain or a known face requirement → review the selected field(s) for the four IDs → confirm/Apply → inspect schedule/drawing. Material, edging, finish, hardware and release remain unresolved. The UI must not manufacture a product catalogue to make the walkthrough seem finished.

## Review and status presentation

Proposed review opens as a contextual page/panel with a compact summary: **“4 fronts; material, grain and left physical edge changed; other 3 edges and both face finishes preserved.”** Show identical changes once with named members expandable. Open differing or destructive rows by default. Before/after comparisons retain all exact values; More details exposes supplied evidence and raw references. Never summarise away replacement of a specified value with unknown.

Show pending drafts on other targets before confirmation. Existing replacement consent may reset those target forms; make that consequence explicit. A field-level merge preserving unrelated target drafts is future work, not an existing safeguard. Changes to draft, reference, target set, field mask, source, applied document, catalogue or provenance invalidate review. Do not persist a checked confirmation across navigation/reload/reconstruction.

Use existing diagnostics to form an action list, with the actual scope and count:

| Status | Meaning and destination |
| --- | --- |
| Design needs correction | Invalid geometry; link to supported input and existing error. No stale valid drawing masquerading as current output. |
| Source changed | Property binding/review is stale; open affected occurrences and existing review/rebase path. |
| Needs a specification | Unknown material attribute, face, grain, edge or finish; open that field on the relevant panel/group. |
| Provisional / evidence unresolved | Supplied value exists; show missing source/engineering decision. Do not treat as an empty field or as approval. |
| Drawing information omitted/deferred | Identify hidden/unplaced coverage versus the 20 explicit supporting deferrals. These are not the same condition. |
| Manufacturing approval unavailable | Hardware/fixings, loads, stability and other engineering requirements remain unresolved; no release action exists. |

Do not add invented runner drilling, grain-sheet-fit or machining checks merely because the report draws example blocker cards. A successful source/BOM check says exactly that, not “Safe to manufacture”.

## Schedule and drawing access

Keep all ten logical schedule fields and the existing occurrence-level data. A compact screen view can show named panel, quantity, nominal size, board and unresolved count; expansion exposes all ten fields and IDs. This is presentation only. Provisional/unknown occurrences remain distinct manufacturing variants even if a visual role header groups them for navigation. Finished dimensions remain Not specified; original engineering BOM blank groups remain separate from finished manufacturing identity.

Retain Drawings & PDF during the first changes. Add thumbnails/search around the existing [SheetPreview](../src/components/drawings/SheetPreview.tsx), not a new drawing engine. Provide an optional close-up for on-screen property notes without changing printed size. Full sheet/actual-print instructions remain accessible.

Later Export should show Workshop/Engineering purpose, independent explicit panel-output scope, actual generated pages and omissions. The current profiles are presentation configurations with largely shared content, not already concise/detailed product packs. Profile/template/projection/title-block controls belong under More settings/company setup. Keep both projections, migrations, fixed printed text/lineweights and common vector output. A shorter Workshop preset must retain agreed semantic coverage or clearly identify a partial preliminary subset; no target page count is promised before generating it.

The current new-app reference is documented as 16 A3 pages; the inspected synthetic setup shows 17. No sheet is removed in this phase. Grain maps, CSVs, controlled release manifests, CNC and supplier purchasing remain future capabilities. Only existing preliminary PDF download may be presented as working.

## State ownership and command boundaries

| Category | Current owner / authoritative path | Redesign rule |
| --- | --- | --- |
| Engineering inputs and derived model | [FurniturePreview](../src/components/furniture/FurniturePreview.tsx) → [engine](../src/furniture/engine.ts), revision and BOM | Keep one source. Screens consume the result; they do not maintain duplicate cabinet models or calculate sizes. |
| Shared inspection selection | FurniturePreview `requestedSelection`, `activeId` through editor/schedule/viewer | Name it “Inspecting”. Keep it separate from explicit proposal targets and future output scope. |
| Applied manufacturing properties | [PanelManufacturingEditor](../src/components/furniture/PanelManufacturingEditor.tsx) session → existing [validation](../src/manufacturing/validation.ts), [source](../src/manufacturing/source.ts) | One source-bound document; a picker never writes directly into applied records. |
| Pending panel edits | Retained [PanelPropertyForm](../src/components/furniture/PanelPropertyForm.tsx) draft/history/selected edge; [GuidedPanelSetup](../src/components/furniture/GuidedPanelSetup.tsx) fields/scope/review | Contextual controls reuse this draft. Extract a controller only when necessary for lifetimes; do not synchronise two editable copies. |
| View orientation | Editor `panelViews` per occurrence → existing mapper and drawing input | UI-only face/turn; preserve physical IDs and original manufacturing coordinates. |
| Catalogue records and pins | Editor library; [catalogue](../src/manufacturing/catalogue.ts), [catalogueEditing](../src/manufacturing/catalogueEditing.ts) | Immutable version selection; current catalogue never silently upgrades applied pins. |
| Apply | [reviewPanelFields / applyReviewedPanelFields](../src/manufacturing/proposals.ts); existing Advanced apply path | Build exact named field operations, review, confirm and validate atomically. Failures retain current applied state. |
| Schedule / variants | [schedule](../src/manufacturing/schedule.ts), [variants](../src/manufacturing/variants.ts) | Derive, do not recalculate in new screens; distinguish navigation groups, finished variants and stock blanks. |
| Output | [DrawingPanel](../src/components/drawings/DrawingPanel.tsx), profiles/preferences, shared generator/PDF | Applied values only; preserve captured-input invalidation and asynchronous export cancellation. |

The old [ProjectContext](../src/state/ProjectContext.tsx) is a separate mechanical-part prototype, not the furniture project source. A future furniture session/recovery controller may collect existing state ownership, but it must not move furniture into that unrelated model or introduce a general store rewrite by default.

### Proposed command sequence, not a second engine

```text
Choose contextual value
  → stage in the existing panel draft; identify physical keys and explicit fields
  → prepare existing source-bound review for exact target IDs
  → display old/new + preserved exceptions + conflicts + evidence
  → explicit confirmation
  → existing validated Apply command
  → replace applied document once, preserve unrelated pending values
  → derive schedule / drawing document from current source and applied values
```

Keep all 29 reference occurrences, 87 component measurements, 26 core relationships, BOM quantities and 20 deferrals. Navigation and display names cannot change identities. `manufacturingReady=false`, `complianceVerified=false` and zero approved purchasing quantities for unverified hardware remain mandatory. No formal tolerance, material, processing or approval fact is created by a UX convenience.

## Apply, save and recovery language

Use **Proposal — not applied**, **Applied to current project**, and **Saved locally: [explicit supported scope]**. Choosing a product is not Apply. Apply is not Save. Saving definitions does not assign them to panels. Drawing preferences update preview immediately but require their own current local save.

Until complete saving exists, do not put an unqualified Save project action in the shell. Link to “Local saves — partial” with exactly what each existing operation retains. Pending form drafts survive normal workspace/panel/mode navigation, but not a closed session. The existing native leave prompt can be suppressed by browser policy and does not cover dimension-only work; it is not crash recovery. The [execution plan](ux-redesign-execution-plan.md) specifies the recovery contract before a unified save promise.
