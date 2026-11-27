# Phase 5UX.7B.1 — Layout, readable forms and engineering references

**5UX.7B.2 update:** [Modal workspace](5ux7b2-modal-workspace.md) supersedes inline expansion with retained dialogs and replaces exact-reference JSON disclosures with structured source records.

The unified workspace remains at `/furniture?workspace=unified`. This phase repairs constrained forms and customer-facing serialization; it does not replace engineering state or drawing generation. No commits or pushes are performed.

## Audited starting point

The tracked working tree was clean at `dff89a4` (`Complete Phase 5UX.7A unified workspace prototype`). The untouched automated suite actually passed **1,063 tests**, and the reported defects were captured against a separate untouched Webpack production build before application edits.

The audit covered FurniturePreview's Design controls and full-viewport shell; PanelManufacturingEditor ownership/selection; retained Basic/Advanced forms and reviewed Apply; CataloguePresetPicker, ManufacturingProductChooser and product facts; BOM/Schedule/Issues; DrawingPanel, DrawingSettings and DrawingReview; project controls and portal confirmations; canonical revision/variant functions; and SVG/plot/PDF text paths.

## Root causes

### Broken forms

`DrawingSettings` used `sm:grid-cols-2 xl:grid-cols-4`. Those breakpoints measure the browser, not the form. A 1440px browser therefore imposed **four columns inside a 250px sidebar**, producing title-block inputs approximately **40.5px wide**. The drawing root also inherited `break-words`, allowing labels to fragment to individual letters.

Advanced editing had the same structural problem: a viewport-triggered `300px 1fr` split inside a roughly 440px inspector. Nested two/three-column grids, inline selects with left margins, flex children and side-by-side product facts compounded the available-width loss. Prototype CSS forced a few individual layouts but did not establish a shared form contract.

The drawing studio scrolled one large grid. A long settings column could move the actual page away and leave blank space beside the form. The workspace itself guessed toolbar height with `calc(100dvh - 190px)` and a 640px minimum. Toolbar wrapping, saved-file messages and expanded movement tools could therefore produce document overflow even when pane rectangles appeared correct.

### Serialized engineering data

These were not ordinary short IDs:

- `getFurnitureRevision` intentionally returns a canonical JSON snapshot of engine recipe and parameters.
- `manufacturingFingerprint` preserves canonical structured data; variant IDs contain a prefix plus a canonical definition and occurrence policy.
- UI paragraphs interpolated those strings as if they were short revision numbers or part codes.
- Several normal technical/business disclosures printed `JSON.stringify(record)` or entire proof/review objects immediately on opening.
- Guided orientation and fallback review summaries could also stringify structured constraints.

The serialization is essential to engineering comparisons and safe project recovery. **Changing or shortening those machine values would be the wrong fix.** This phase changes only how they are presented.

## Shared layout repair

`src/components/presentation/forms.css` provides reusable primitives:

| Primitive | Behavior |
| --- | --- |
| `ui-form-surface` | Named inline-size container; explicit `min-width: 0`. Nested editors measure their own available width. |
| `ui-form-grid` | One column by default; two only at **36rem actual container width**. Never four equal input columns. |
| `ui-split-grid` | One region by default; diagram/editor split only at **52rem actual container width**. |
| `ui-choice-grid`, `ui-summary-grid` | Container-aware choices and read-only summaries, with bounded readable tracks. |
| `ui-facts` | Stacked facts in narrow panels; label/value pairs only when actual space permits. |
| `ui-metadata-row` | Metadata labels/values/removal remain available in a narrow-safe grid. |

Field labels use normal word boundaries and no forced hyphenation. Text/number inputs, selects and textareas fill their usable track, have zero intrinsic-width traps and minimum 40px height. Unified editing labels and controls use 14px type; fonts are not shrunk to accommodate broken columns. Only identifier/value areas may wrap long tokens; ordinary labels do not use `break-all` or `overflow-wrap:anywhere`.

Read-only summary values have their own emergency wrapping rule. This matters for a long manufacturer/SKU token inside a native disclosure: normal wrapping inherited from its summary must not let the product value escape the panel. The retained Schedule regression exercises this with a deliberately long synthetic manufacturer code after Save/Open.

This applies to title block/numbering, drawing profiles/output settings, Basic decisions and provisional entries, Advanced properties/matching, catalogue authoring, facts and Schedule details. Existing field names, values, limits, handlers, validation and numbering behavior remain intact.

**Expand drawing settings** provides a focused full-width work area with sensible paired rows. Compact settings scroll independently alongside the actual page. **Return to package and contents** restores the purpose/content view. **Expand editor** gives the retained manufacturing editor additional width; it is not another editor or a second draft store. These expansion states are session-only and do not enter the project file.

The shell is now a viewport flex layout whose remaining stage height follows the real toolbar. Pane minimum sizes, dock bounds and movement-tool scrolling account for the actual stage size. Desktop overflow is bounded at the CAD stage; individual panels remain scrollable. Short-height/mobile layouts deliberately stack instead of promising simultaneous three-column editing. Project recovery options use a bounded popover; existing native confirmation dialogs receive scoped light styling and retain their original focus, Escape and replacement logic.

Expanded manufacturing uses a bounded tree/model pair and gives the inspector the remaining width at intermediate desktop sizes. This prevents the large-desktop minimums from overflowing an 851–1100px window. Expansion styling applies only to the Manufacturing task; switching to Inspect, Design or Drawings keeps those layouts independent while retaining editor state.

The 3D canvas can flex vertically inside the reserved model row. Its former 200px minimum, combined with wrapped narrow toolbars and footer text, could otherwise clip the footer even when the overall grid fitted. The live model, controls and footer remain in the same component; no camera or geometry logic changes.

## Serialization classification and treatment

| Site/category | Actual purpose | Treatment |
| --- | --- | --- |
| `src/furniture/revision.ts`, manufacturing fingerprints and variant generation | Canonical engineering identities and source binding | **Unchanged.** No new hash, display ID or replacement identity is generated. |
| Project serializers/parsers, local property/library/preset/preferences saves | Portable/local persistence and strict validation | **Unchanged.** Schema v1 and existing migration/rejection rules remain intact. |
| React keys, `data-variant`, `data-manufacturing-variant`, SVG source/plan attributes | Internal reconciliation, selection/traceability and test references | **Retained exactly.** Attributes are not ordinary visible text or tooltips. |
| BOM/inspector variant paragraphs, Schedule proof/revision disclosures, drawing source/evidence references | Machine snapshots shown as normal text | Replaced with structured summaries and exact-reference controls. |
| Applied records, catalogue evidence, full review values and binding proofs | Useful deep technical inspection | A collapsed, explicit **Technical source details** gate. Raw payload DOM is created only after deliberate expansion. |
| Physical IDs and BOM codes | Genuine stable human-inspectable references | Preserved in identifier-specific wrapping areas; canonical references offer exact copy. |
| Guided local frame and catalogue stock orientation | Structured but meaningful domain facts | Signed U/V/T axes, stock direction and explicit reversal wording. Unknown structures point to retained technical details instead of dumping JSON. |
| Proposal fallback formatting | Existing domain helper can serialize unfamiliar structures | Presentation wrapper preserves established business wording, formats supported constraints and directs other structures to complete technical data. Review commands/fingerprints are untouched. |
| Clipboard/export filenames/labels/tooltips | Human interaction/output names | No canonical reference is added to normal labels, tooltips or filenames. Copy writes the exact original string, not a shortened alias. |

`TechnicalReference` presents normal IDs normally. For canonical strings it says that an exact canonical snapshot exists, with its length, and provides **Copy exact …**. Inspecting the payload is a separate explicit disclosure. Copy failure gives a manual-selection route rather than claiming success. `TechnicalPayload` retains the complete data in a bounded focusable preformatted area when explicitly requested.

This is display projection, not data migration. Full physical identities, catalogue pins, unknown engineering fields and before/after values remain available. Critical warnings, stale-source/approval status, quantities and nominal-size distinctions remain visible independently of technical payloads.

## Customer-facing source summaries

- BOM/Schedule continue to show physical names/roles, quantities, nominal sizes, material/grain/edge/finish status, exceptions and all ten original manufacturing fields. Ordinary occurrence disclosures no longer dump a variant definition or entire applied record.
- Drawing source/output scope shows the actual drawing project name, drawing revision, supported furniture configuration, selected package, current/withheld source status and actual pinned-definition count.
- Configuration wording reads only known family/mm/dimension/count fields from the existing canonical source snapshot. Missing, malformed or unsupported input reports summary unavailable; no default dimensions are invented.
- Exact canonical snapshots stay internal and copyable. The concise description is never passed back to a validator, fingerprint, saved file or release decision.

## PDF and SVG audit

The visible PDF paths use `plotSheet` text primitives, human schedule cells and existing title-block metadata. PDF title/author use the customer's title-block fields; the subject/creator are fixed human-readable descriptions. No separate annotation writer adds canonical snapshots. Canonical source/variant values occur in internal plan bindings, table identities and SVG data attributes, not default printed text. The audit test examines text from **all 16 reference sheets** and rejects serialized object text there.

No drawing generator, plotter, title-block engine, PDF export code, text font or output fixture was changed. User-edited title fields still affect PDFs through the original profile handlers. The original baseline must remain separate and is compared through production Chrome SVG snapshots and decoded PDF vector/text streams. There is no silent fixture replacement or engineering traceability reduction.

## State ownership and safeguards

FurniturePreview still owns the source and shared occurrence selection. PanelManufacturingEditor owns applied specifications, pins/catalogues, drawing preferences and retained forms. Forms own their drafts, scopes, undo and reviewed consent. This phase changes classes/presentation and adds UI-only expansion state; it does not relocate forms or establish another engineering store.

Preserved: reference **29 physical IDs / 87 nominal measurements / 26 relationships**, BOM/variants, physical face/edge mapping, grain/matching state, catalogue pins, reviewed Apply, project schema v1, safe New/Open/Save, current package rules, PDF cancellation, `manufacturingReady=false` and unverified hardware excluded from approved purchasing. No cutting/finished-size, fitting, construction, supplier or CNC calculation is introduced.

## Verification and screenshots

`scripts/check-layout-readability.mjs` captures the untouched build with `DRAFTELM_CAPTURE_BEFORE=1`, then checks the final build by default. It measures actual input rectangles, word-range wrapping, column positions and viewport overflow rather than checking class names. It uses real clipboard copying, field edits, metadata creation, numbering changes, Save/Open, keyboard focus, exact 3D highlighting, Basic/Advanced drafts and inspector expansion. It scans rendered text for serialized objects while allowing only explicitly opened technical payloads.

The matrix covers **1920 × 1080**, **1440 × 900/1000**, **1280 × 800**, **1024 × 768**, **900 × 800**, **851 × 800** and **390 × 844**, including movement-tool expansion and narrow/expanded editors. Existing production regressions additionally cover Apply consent, pins, exceptions, issue focus and original drawing vectors.

The retained camera screenshot comparison is run with its original tolerance. One concurrent software-renderer run exceeded that tolerance; its final rerun isolates the camera checks before other Chrome suites start. No test threshold or reference fixture was relaxed.

Final retained screenshots, measured results, changed files and all suite reports are linked in [5ux7b1-verification.json](5ux7b1-verification.json). The image directory is `Docs/ux-5ux7b1/`.

Final production build: `HIKQ2-S8UaNsmFzvcz8Lf`. Chrome: **158.0.8127.37**. **23 screenshots** are retained, including the six comparison pairs. All browser reports were produced after this final build; reports that carry a build ID match it.

| Verification | Final result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass, no warnings |
| `npm test` | **1,068 passed / 0 failed** (five new presentation/audit tests) |
| `npm run build -- --webpack` | Pass |
| New actual-DOM readability checks | **6 groups passed** |
| Retained Chrome suites | **67 groups passed**: unified 11, workspaces 14, recovery 8, packages 8, Schedule 6, component groups 6, compact 6, guided 8 |
| Original output comparison | **16/16 SVG sheets and 16/16 PDF page streams unchanged**; vector A3 landscape retained; no baseline replaced |

The evidence bundle includes the complete automated-test log, TypeScript/lint/build logs, nine browser reports, untouched capture measurements and a newly generated [reference PDF](ux-5ux7b1/reference-output.pdf). Whole PDF bytes may differ through timestamps; decoded vector/text page streams are the regression authority.

### Files changed

| Area | Files |
| --- | --- |
| Shared presentation | New `src/components/presentation/forms.css`, `engineeringText.ts`, `TechnicalSourceDetails.tsx` |
| Workspace and project surfaces | `FurniturePreview.tsx`, `unified-workspace.css`, `UnifiedInspectionDock.tsx`, `UnifiedInspector.tsx`, `ProjectFileControls.tsx`, `ConfirmProjectAction.tsx` |
| Manufacturing | `GuidedPanelSetup.tsx`, `PanelPropertyForm.tsx`, `PanelManufacturingEditor.tsx`, `ManufacturingSchedule.tsx`, `ManufacturingProductChooser.tsx`, `CataloguePresetPicker.tsx` |
| Drawing UI | `DrawingPanel.tsx`, `DrawingSettings.tsx`, `DrawingReview.tsx` |
| Verification | New `tests/engineeringPresentation.test.ts`, `scripts/check-layout-readability.mjs` and retained evidence under `Docs/ux-5ux7b1/` |
| Documentation | This report, `5ux7b1-verification.json`, updates to `unified-workspace-architecture.md` and `ux-redesign-execution-plan.md` |

The manifest lists every changed path. Domain source under `src/furniture`, `src/manufacturing`, `src/drawings` and `src/project` is unchanged. No dependencies, project schemas, engine fixtures, commits or pushes were introduced.

### Before/after evidence

The six comparison pairs use a **1440 × 1000** viewport and the same reference geometry. Advanced editing targets the same physical drawer-bottom occurrence. Later screenshots also show clearly synthetic editing/recovery demonstrations; their project revision/status messages reflect those actions.

| Surface | Untouched baseline | Repaired workspace |
| --- | --- | --- |
| Full desktop | [Before](ux-5ux7b1/before-desktop.png) | [After](ux-5ux7b1/after-desktop.png) |
| Title block | [Before: 40.5px inputs](ux-5ux7b1/before-title-block.png) | [After: 273.625px inputs](ux-5ux7b1/after-title-block.png) |
| Drawing source | [Before](ux-5ux7b1/before-drawing-source.png) | [After](ux-5ux7b1/after-drawing-source.png) |
| BOM occurrence | [Before](ux-5ux7b1/before-bom-expanded.png) | [After](ux-5ux7b1/after-bom-expanded.png) |
| Ten-field Schedule | [Before](ux-5ux7b1/before-schedule-expanded.png) | [After](ux-5ux7b1/after-schedule-expanded.png) |
| Advanced inspector | [Before](ux-5ux7b1/before-advanced-editor.png) | [After](ux-5ux7b1/after-advanced-editor.png), [readable property fields](ux-5ux7b1/after-advanced-fields.png) |

Additional evidence: [expanded title settings](ux-5ux7b1/after-expanded-title-block.png), [Basic provisional product](ux-5ux7b1/after-basic-material-editor.png), [expanded inspector](ux-5ux7b1/after-expanded-editor.png), [maximised ten-field Schedule](ux-5ux7b1/after-schedule-full-details.png), [explicit technical payload](ux-5ux7b1/after-technical-details.png), [MacBook-sized settings](ux-5ux7b1/after-macbook-title-block.png), [1024px settings](ux-5ux7b1/after-tablet-title-block.png), [390px title block](ux-5ux7b1/after-mobile-title-block.png), [390px workspace](ux-5ux7b1/after-mobile-workspace.png).

## Remaining limits

- Native selects can abbreviate a very long selected option within the closed control. The full native option and accessible name remain available; selection behavior is unchanged.
- Long settings, technical data and lists intentionally scroll inside their owning pane. Mobile/very short windows stack and may scroll the document.
- The retained 3D camera keeps its zoom/orbit when the dock or inspector changes size. A maximised dock can crop the current model framing; use zoom or Reset view. Automatic refitting needs a separate interaction decision so resizing does not silently discard the customer's chosen view.
- Full technical payloads are deliberately available after explicit inspection, and user-authored text may itself contain braces/JSON. The cleanup targets application-generated internal object exposure, not censorship of customer text.
- Some engine part names still repeat for left/right members; exact IDs remain available. This phase does not invent part naming or reinterpret physical orientation.
- The broader prototype theme still uses scoped legacy colour adaptations; this is not a complete design-token/component-library migration or a workshop-user study.
- Source approval, manufacturing release, finished-size arithmetic, supplier verification and arbitrary export subsets remain outside this phase.

Recommended next milestone: observe workshop users completing title-block, exact-product and exception-review tasks in resized inspectors. Use that evidence to shorten Advanced guidance and improve section navigation before a broader design-token migration. Keep any release/approval or manufacturing-calculation work separate.
