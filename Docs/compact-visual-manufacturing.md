# Compact visual manufacturing — Phase 5UX.5B

**Phase 5UX.5D.1 update:** [Workshop Schedule and issue navigation](intelligent-manufacturing-schedule.md) adds concise role summaries, exact occurrence detail/actions and evidence-backed review links. The original ten-field dataset, manufacturing variants, drawing/PDF engines and project schema v1 remain unchanged. Earlier descriptions of the dense screen table are historical.

**Phase 5UX.5C update:** [Compact manufacturing across all component groups](all-component-manufacturing.md) adds four navigation groups (4 fronts / 4 main carcass / 1 back / 20 box panels), derived role views and role-scoped Basic proposals. Older three-group descriptions below are historical. Physical assemblies, generic reviewed Apply and project schema v1 remain unchanged; older broad draft scopes recover intact and require explicit narrowing in Basic.

**Phase 5UX.4 implemented:** [Complete project saving and recovery](project-save-recovery.md) now provides portable Save/Open/New project, full source and catalogue/profile recovery, and optional source-bound uncommitted panel drafts. Earlier partial-save audits below are historical where superseded. The [version-1 file contract](project-file-format.md) documents validation, exclusions and compatibility.

Implemented 24 November 2026 from the [5UX.5A audit](competitor-ux-gap-analysis.md), [interface blueprint](draftelm-interface-blueprint.md) and [execution plan](ux-redesign-execution-plan.md). This is a focused drawer-front workflow, extended through the existing rectangular-panel editor. It is not the full proposed project-start, company-account, Review/Export or recovery system.

## What is visibly simpler

Manufacturing now opens with compact project/task navigation, a short preliminary-information summary, named component groups and one occurrence selector. The selected panel and apply scope sit beside the active manufacturing decision. The reference's actual front is visible without scrolling at **1500 × 1100** and **1280 × 900**. The general assembly remains available in Design; no second 3D or furniture engine has been added.

Three persistent decision cards show the current **Board material**, **Edge banding**, and **Good face, grain & finish** settings. Opening one changes the contextual controls, not the project specification. Clicking a physical edge opens that edge's treatment. The larger A/B diagram, face flip, quarter-turn, grain arrow and a named-edge dropdown use the existing mapper. The dropdown provides list/keyboard access without relying on clicking a thin edge.

Selected library products remain visible as named version/status summaries rather than reverting to an apparently empty preset selector. Search covers supplied manufacturer, product, range, type, decor, nominal thickness and code. Results show known attributes and explicit versions. **More details** exposes known/unknown facts, ownership, codes and supplied evidence without changing to Advanced. Edge details permit precise individual treatment references; face details expose the existing precise appearance/visibility roles. Advanced retains its full editor and older explicit bulk operation.

Repeated per-question diagnostics are consolidated into a group-information disclosure whose actions open the relevant decision. Global invalid/stale source warnings and the not-approved status remain visible. Counts describe applied records, can overlap, and never represent a manufacturing-readiness percentage.

## Everyday workflow

1. Choose **Drawer fronts — 4 panels**, then inspect a named front. Current drawer IDs remain bottom-to-top; the first front is the bottom drawer. Inspecting one front does not mean only that front will change.
2. Choose **Board material**, browse existing records and explicitly use an exact version in the proposal. If no catalogue is loaded, continue unresolved or use **Add provisional board**. Supply only facts you know. This creates a local project catalogue version and stages it; it does not approve it or apply it.
3. Click a physical edge or choose its displayed name. Select a supplied edging product, enter a provisional custom product, or explicitly choose **No treatment** or **Not specified**. Generic banding remains incomplete. Select other physical edges individually to add further explicit fields; there is no automatic all-visible-edge assignment.
4. Open **Good face, grain & finish**. Choose the physical A/B requirement, supplied quality criterion, explicit grain orientation and finish as needed. Opposite faces remain independent. None of these requirements is inferred from camera visibility or material appearance. Continuous grain matching is not implied.
5. Choose **Selected front only**, **All 4 drawer fronts**, or expand **Choose occurrences** for an explicit subset. The target count is always next to the preview. Other groups use their actual membership/count, not a hardcoded four-front scope.
6. Check which fields will apply. Review the exact field comparisons, changed-panel count, differences, preserved fields/individual exceptions, source compatibility and pinned version status. Expand occurrence details for exact IDs, source revision and full before/after values. Explicit confirmation is required before **Apply reviewed proposal**.
7. Inspect the applied schedule/drawings. **Save applied properties locally** remains a separate partial local save. It does not save furniture dimensions, pending forms or the complete project. Libraries and drawing preferences retain their separate existing saves.

Choosing another decision or navigating between panels/workspaces does not implicitly Apply or discard values. The existing per-occurrence retained draft is shared with Advanced. Unfinished contextual product creation also survives normal panel/mode/workspace switching. It is session state, not durable reload recovery.

## Product data: a small optional extension

[catalogue.ts](../src/manufacturing/catalogue.ts) now accepts optional, typed `product` facts on the existing material, treatment and finish definitions:

```ts
interface CatalogueProduct {
  schemaVersion: 1;
  manufacturer?: string;
  product?: string;
  range?: string;
  type?: string;
  decor?: string;
  sku?: string;
}
// CatalogueDefinition.product?: CatalogueProduct
// Nominal thickness remains the existing nominalThicknessMm field.
```

These are supplied catalogue facts, not an external supplier dictionary. Treatment kind remains the existing edge-band/lipping/other value. Product type is a supplied description, not a newly validated manufacturing classification. There are no supplier APIs, availability feeds, automatic brand/decor inference, approved compatibility records or authenticated company approval.

Legacy catalogue/property envelopes and immutable pins retain their existing schema and exact fingerprints when `product` is absent. No migration fills or rewrites old records. Old definitions are searchable by their known names/codes; absent structured attributes display **Not specified**. New nested metadata has an explicit version, rejects unsupported keys/versions/invalid text, and participates in the existing entry/pin/evidence fingerprints. Changing its facts requires a higher immutable entry version and explicit selection. An older application that does not support this extension must reject it rather than strip it from a pin.

Custom creation is a small project-local route, not a catalogue administration system. New entries are provisional, with unknown optional facts omitted. Board proposals remain bound to the selected source stock and actual nominal thickness. Edge thickness is optional and validated when supplied; no size allowance is calculated. A supplied manufacturer plus SKU is also recorded as a supplied manufacturer-code pair. Finishes use the user's supplied reference/name. Creating a version does not save the library locally or assign it to occurrences until the reviewed Apply workflow completes.

The existing stock/thickness checks disable incompatible board results and validate every target again during review. A matching board stock/thickness does **not** establish material grade, tape/finish compatibility, structural suitability or approval. Even a supplied verified catalogue record creates provisional occurrence properties. The real reference still starts with an empty catalogue and unspecified manufacturing requirements; no production products were invented.

New helpers are [productSelection](../src/components/furniture/productSelection.ts) and [ManufacturingProductChooser](../src/components/furniture/ManufacturingProductChooser.tsx). They use existing parsers, pin merging, immutable version creation and staging. Drawing generators remain unchanged: their existing names/codes/library references and complete source-bound pins continue to be used; this phase does not add product-attribute columns to paper schedules or legends.

## Physical identity and Apply safeguards

[PanelFaceDiagram](../src/components/furniture/PanelFaceDiagram.tsx) has a larger presentation option. It still obtains the physical edge/face mapping from [panelFaceView](../src/manufacturing/panelView.ts). Displayed Top/Bottom/Left/Right change with the face/turn; saved physical keys do not. A/B are neutral identities, not automatic good/reverse designations. Internal U/V/E keys remain under contextual technical references, in Advanced and existing engineering output.

The tested B/90° reference maps displayed Left to physical `v-min` (E3). This is a result of the actual signed frame, not a new hardcoded mapping. Differently oriented/mirrored groups still require narrower or individual review; the existing domain blocks unsafe group copying atomically.

[GuidedPanelSetup](../src/components/furniture/GuidedPanelSetup.tsx) continues to call **reviewPanelFields / applyReviewedPanelFields**. Only explicitly included fields change. Unchecked fields, unselected occurrences, matching registrations and other requirements remain on their original records. The Advanced all-fields bulk action retains its different, explicit semantics.

[proposalPresentation](../src/components/furniture/proposalPresentation.ts) groups identical review comparisons for display only. It does not merge manufacturing variants or alter the review used by Apply. Differing before-values are shown separately. Existing differences outside the selected field mask are identified as preserved and can be inspected by occurrence; a read-only exported field accessor reuses the existing domain value lookup. Selected-field differences are replacements requiring explicit confirmation, not an automatic exception-inheritance policy. To preserve such an exception, exclude that occurrence or uncheck that field and review again.

Review invalidates on changed draft, scope, fields, source, applied document, catalogue, view or synthetic provenance. The complete existing source/pin/fingerprint validation still runs on Apply. Failed/blocked operations retain current work. Pending drafts on other targeted panels retain the existing additional replacement warning. Full field-level merging of those other pending drafts is not implemented.

## Visual evidence

All desktop UI screenshots are **1500 × 1100**, except the labelled **1280 × 900** smaller-desktop capture. Mobile is **390 × 844**. The before screenshot was freshly captured from the pre-change production artifact; after screenshots use the finished production build. Both default desktop images show the same untouched reference and empty catalogue.

| View | Evidence |
| --- | --- |
| Matching default desktop comparison | [Before](ux-5ux5b/before-desktop.png) · [After](ux-5ux5b/after-desktop.png) |
| Smaller desktop | [1280 × 900](ux-5ux5b/after-small-desktop.png) |
| Exact supplied product facts | [Product search/details](ux-5ux5b/material-products.png) |
| Physical B/90° edge and grain | [Edge editing](ux-5ux5b/edge-editing.png) |
| Explicit partial scope | [Three of four fronts](ux-5ux5b/scope.png) |
| Compact review | [Three fields / four fronts](ux-5ux5b/compact-review.png) |
| Precise face requirement | [Contextual face details](ux-5ux5b/good-face.png) |
| Existing full editor | [Advanced](ux-5ux5b/advanced.png) |
| Narrow-screen access | [Mobile](ux-5ux5b/mobile.png) |
| Actual vector PDF renders | [Reference GA](ux-5ux5b/reference-ga-pdf.png) · [Synthetic B/90° MP](ux-5ux5b/reviewed-panel-pdf.png) |

All non-default product/property examples are explicitly **SYNTHETIC**, provisional fixtures in isolated browser contexts. They are not new real company catalogue entries, approval records or reference-chest defaults.

The compact three-field/four-front review measured **412 px high**. The audit's three-field/four-front example was **2,000 px**; fixture wording differs, so this is a concrete composition comparison, not a controlled customer timing study. Occurrence-level details were collapsed for the measurement and remain available. At both desktop sizes, the actual front outline and explicit scope choices fit the first viewport; ancillary details and local-save controls can still require scrolling.

The reference GA and representative synthetic panel PDF were rendered from actual A3 media boxes at 108 dpi (1785 × 1262 px) and visually inspected for panel references, dimensions, orientation, grain/edge keys, notes and preliminary title blocks. This is a screen review at A3 dimensions, not a physical printer trial or formal standards verification.

## Verification results

- **852 automated tests passed**, zero failures: 831 existing plus 21 new catalogue/presentation regressions. New tests cover legacy fingerprint preservation, all three product kinds, unknown/invalid metadata, evidence invalidation, immutable pins/conflicts, search, stock/thickness refusal, incomplete custom treatments, invalid thicknesses, exact review grouping, source-bound Apply, readiness restrictions and preserved individual edge exceptions.
- Standalone TypeScript, lint, Webpack production build and `git diff --check` passed.
- **28 production Chrome check groups passed**: six compact-workflow groups, eight guided regressions and fourteen workspace/Advanced regressions. These include desktop/smaller desktop/mobile, keyboard edge/list navigation, empty/multiple/provisional products, contextual custom fields and details, face roles, A/B/turn mapping, unknown/none distinction, exact scopes, reviewed replacements, preserved exceptions, conflicting frames, stale catalogue/source, shared drafts, local Save/Load, both profiles/projections, no-WebGL fallback and stale asynchronous PDF cancellation.
- The reference package remains **16 A3 pages**. All **16 SVG sheets and all 16 decoded PDF page vector/text streams** matched the freshly captured pre-change baseline. Reference output remains vector-based; no drawing-generation/rendering engine or profile was changed. The guided synthetic library example remains **17 A3 pages** with its used-version legend.
- Preserved reference invariants: **29 panel occurrences, 87 nominal component measurements, 26 core functional relationships**, the **20 supporting deferrals**, original BOM formulas/identities and manufacturing-variant reconciliation. Furniture engine, geometry, drawing modules and dependencies have no changes.
- `manufacturingReady=false`, `complianceVerified=false`; unverified hardware remains excluded from approved purchasing. Filling cards, creating custom products or confirming Apply never establishes manufacturing approval.

Repeatable checks: [compact browser script](../scripts/check-compact-manufacturing.mjs), [guided script](../scripts/check-guided-manufacturing.mjs), [workspace script](../scripts/check-furniture-workspaces.mjs), [new automated tests](../tests/compactManufacturing.test.ts). The guided script's locators were updated for the new decision cards/product chooser; existing assertions remain. Browser tooling was installed temporarily outside the repository; no dependency was added.

Build first, then run browser scripts after `.next` is stable. Set `DRAFTELM_PLAYWRIGHT_MODULE` to an existing Playwright installation and `DRAFTELM_UX_ARTIFACTS` to the desired artifact directory. Workspace parity requires `DRAFTELM_UX_BASELINE_SHEETS` and `DRAFTELM_UX_BASELINE_PDF`; without them it cannot claim a pre-change comparison. The compact script's optional `DRAFTELM_UX_DEV_URL` supports development inspection; the delivered result uses production artifacts.

Durable browser reports: [compact](ux-5ux5b/verification.json), [workspace/parity](ux-5ux5b/workspace-verification.json), [guided](ux-5ux5b/guided-verification.json), and [combined validation/capture manifest](ux-5ux5b/capture-manifest.json). Local run logs use `/private/tmp/draftelm-5ux5b-*-final.log`, plus `draftelm-5ux5b-workspaces.log` and `draftelm-5ux5b-guided.log`. Generated reference/example PDF files remain in those local browser artifact directories.

## Remaining UX work and next stage

1. **Full-project saving/recovery remains deferred.** Current local saves omit design inputs/configuration and pending forms; closing/reloading is not complete recovery. Dimension-only work still lacks a full-project dirty/recovery guard. Deliver the versioned applied-project snapshot before advertising Resume project, then add explicit draft recovery.
2. Add multi-edge selection/copy gestures with the same physical mapping and one complete reviewed scope. Current users can stage multiple edges individually; no automatic visible-edge treatment exists.
3. Add clearer preserve-versus-replace decisions for selected-field exceptions and property-level merging of other target drafts. Current exact subset selection, before/after disclosure, atomic validation and replacement consent remain the safeguards.
4. Extend exact product search with optional structured facets, richer supplied sources and reviewed library administration. Legacy entries may still have only names/codes. New product facts are UI/pin data, not new printable catalogue columns. Company accounts, approval authority, revocation and verified product compatibility need separate governed data/services.
5. Improve the mobile path to the active decision; it still stacks below the panel. The ten-field schedule, technical status abbreviations and drawing settings retain their earlier density. Review/Export purpose presets and output scope independent of inspection are later stages.

Recommended next investment: the execution plan's **P1 full local applied-project snapshot/recovery** contract, with explicit legacy partial imports, safe failure/rollback and source regeneration before property validation. Keep catalogue governance and manufacturing release as separate engineering work. No finished-size calculation, allowances, machining, CNC, AI integration or supplier API was added.

No commit or push was performed. The uncommitted 5UX.5A documents/screenshots and supplied research PDF were preserved.
