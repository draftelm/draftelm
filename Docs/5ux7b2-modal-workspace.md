# Phase 5UX.7B.2 — Modal-based manufacturing workspace

**Superseded presentation details:** [Phase 5UX.7C](5ux7c-complete-workspace-refinement.md) replaces the blocking Model Tools dialog with a non-modal viewer dock and refines Drawing Review. The evidence below records the actual 5UX.7B.2 build; it is not a report of the later implementation.

The local unified workspace remains `/furniture?workspace=unified`. This is an original DRAFTELM presentation around the existing furniture application. No competitor code, assets or branding are used. No commits, pushes, hosting registration or publication are performed.

## Repository audit

The actual starting tree was clean at `5451973` (`Complete DRAFTELM unified workspace and UX layout improvements`), despite the handoff's older uncommitted-state note. No applicable AGENTS.md was found. All eight requested architecture/workflow documents, existing layout CSS, state owners, catalogue selection, canonical reference presentation and production Chrome scripts were inspected before implementation. The untouched baseline passed 1,068 tests and standalone TypeScript.

## Layout decisions

The main workspace is a viewport-height flex/grid shell: compact project actions and task toolbar, assembly tree, large live model, contextual inspector and a default 190px quick dock. Pane content scrolls internally. The dock retains its active BOM/Schedule/Issues tab, keyboard/pointer resizing and collapse controls. Full inspection replaces maximising a narrow dock as the main detailed workflow. The dock still has a bounded maximise option.

Everyday Basic material, physical edge/face, grain and finish decisions remain in the right inspector. Advanced editing uses a large dialog containing the existing retained editor. Library administration, legacy local saves and model movement/explosion have separate focused surfaces. Choosing a task, selecting a product or closing a dialog never invokes Apply.

On phones, the central model and compact dock remain in the viewport. Manufacturing uses the remaining space for an internally scrolling Basic editor. Assembly/design controls are available from Parts. Large dialogs use the full viewport. Full inspection explicitly switches between table/issues and live model; it never forces them side by side on a narrow screen. Wide Schedule columns scroll inside their table, rather than increasing document width.

## Dialog architecture and accessibility

`WorkspaceDialog` uses native `HTMLDialogElement.showModal()`, with a labelled title, optional description, explicit modal semantics, initial Close focus, inert background, native focus ownership plus explicit Tab/Shift+Tab boundary wrapping over visible enabled controls, Escape cancellation and opener focus restoration. The keyboard run exposed a native boundary escape into browser chrome, so explicit boundary wrapping was added and retested. Header Close and footer Done/Cancel remain outside the scrolling body. No new UI framework or runtime dependency was added. Focused dialogs fit their content and cap their height; complex dialogs fill most of the viewport.

Dialog children stay mounted when closed. Basic/Advanced drafts remain owned by the existing forms; provisional product authoring fields remain in their chooser instance. Cancel/Done closes without applying, restoring or discarding them. There is consequently no discard warning on an ordinary close: nothing is discarded. Existing explicit project/local replacement actions retain their confirmation and draft-loss descriptions. Unfinished reusable-product forms remain session-only, as before; Save/Open does not claim to recover them.

`RetainedSurface` moves a stable DOM surface into a dialog slot and restores it synchronously using a marker on cleanup. It does not reparent the React owner or create a second editor/Canvas. The model therefore retains its renderer, camera/OrbitControls and selection through inspection cycles. Screenshot capture waits for the visible Canvas to match its current host dimensions after relocation. Session replacement still intentionally creates a fresh project, as before. Focused product or confirmation dialogs can appear above an editor; there is no second complex editor or inspection scene underneath them.

## Shared engineering and selection state

- `FurnitureProjectSession` continues to own the source specification, physical selection, visibility, camera reset and visual movement state. Model, tree, dock and full inspection call the same `onSelect` reconciliation.
- `PanelManufacturingEditor` continues to own applied occurrence data, catalogue versions/pins, drawing profile and retained form/review state. No dialog holds an independent applied copy.
- Full inspection projects `unifiedInspection`, the existing workshop Schedule and review adapter. BOM rows retain every physical occurrence, quantity, nominal size, source BOM and complete variant reference. Schedule exposes all ten existing engineering fields in a readable table with sticky headers. Search/group/role filters change presentation only. Group summaries make no interchangeability claim.
- A physical model pick reveals the exact selected table row and clears a filter only when that new selection would otherwise be hidden. Row selection highlights the same exact physical panel. Closing retains selection and the same live Canvas.
- Issues reuse the source/applied/evidence proof and existing `navigate` guard. Issue actions close inspection and open the existing editor target. Drawing issue-to-sheet and issue-to-panel links use their original guarded paths.
- Drawing review contains the same controlled `DrawingPanel`, SVG plotter and captured-document PDF exporter. Actual generated contents determine counts. Fit page / zoom and Previous/Next are presentation controls. Optional Inspect in 3D relocates the same live Canvas beside the document; phones show drawing or model sequentially. Source/profile/package changes continue cancelling stale in-flight exports.
- Product selectors reuse `findProducts`, `productFacts`, `productUnavailable` and `customProductVersion`. Only actual recorded versions are shown; missing attributes remain unspecified. Supplied verification does not mean company or manufacturing approval. Select stages the existing draft/proposal; stock/thickness restrictions, field masks, exceptions and reviewed Apply remain authoritative.

## Remaining variant-string root cause

The reproduction path was BOM/Schedule → Technical source details → `TechnicalReference` → “Inspect exact Manufacturing variant” → `TechnicalPayload`. The earlier phase had hidden serialization behind a disclosure but still rendered the entire prefixed canonical JSON string in a `<pre>` when opened.

`TechnicalReference` now presents a short stable display checksum and preserves its byte-for-byte exact copy action. This checksum is explicitly presentation-only; no engine identity, fingerprint, equivalence rule, revision, pin or serializer changes. `TechnicalPayload` now decodes serialized references at the display boundary and renders labelled nested source records. Nested structures remain expandable instead of producing a JSON wall. The shared boundary also covers adjacent BOM, Schedule, Issues, drawing traceability, catalogue and proposal disclosures. Canonical identifiers remain available through Copy exact actions.

## Engineering boundaries

No furniture/manufacturing/project/drawing domain engine files change. The reference retains 29 physical panels, 87 nominal measurements and 26 core relationships, exact physical A/B/edge mappings, immutable catalogue pins, reviewed Apply, schema-v1 project files and existing source/drawing revision semantics. All output remains Preliminary/Draft. Manufacturing readiness and compliance remain false/unverified; unverified hardware allowances have approved purchasing quantity zero. No CNC, DWG/DXF, process allowance, fitting rule or supplier API is introduced.

## Verification and visual review

The finished tree passed **1,068 automated tests**, standalone **TypeScript**, **ESLint** and the **Webpack production build**. **75 production Chrome check groups passed** against build `93iQ5HvMdg3vlJSoxPJkO`: 19 new modal groups plus 56 existing groups across project recovery, workspaces, guided/compact/all-group manufacturing, Schedule and drawing packages. Browser: Chrome 158.0.8127.37 with isolated synthetic local projects and actual finished production artifacts.

The new `scripts/check-modal-workspace.mjs` exercises real WebGL pointer picks, exact occurrence synchronisation, same-occurrence reselection after filtering, ten-field Schedule rows, issue-to-field focus, modal focus boundaries/return, retained drafts, explicit product selection, denied clipboard access, actual tablet dock resizing, Save/Open recovery, output parity and repeated renderer cycles. Desktop 1590 × 990, laptop 1440 × 900, tablet 1024 × 768 and mobile 390 × 844 fit inside the viewport. Mobile table/model views are sequential. Five additional inspection cycles retained **one active WebGL context**. No browser runtime or console errors were recorded in the modal suite.

All **16 original SVG sheets matched byte for byte**, and all **16 reference A3 PDF vector/text streams matched** the previous phase. The unedited reference uses the original first-front selection for Custom parity. Workshop generated 11 sheets and Detailed Engineering 15; counts and downloaded PDFs were checked against actual generation. Applied values remained separate from pending edits. Actual schema-v1 files restored independent pending Basic/Advanced proposals; original catalogue-pin, per-occurrence exception and stale-export regressions also passed.

One unchanged legacy camera screenshot comparison exceeded its existing 0.015 pixel-difference threshold during concurrent software-rendered Chrome runs (observed 0.0226268). The **complete 14-group workspace suite passed when rerun alone**. No camera code, assertion or threshold was changed. The failed-attempt log and the final accepted report are retained with the evidence.

The two product-authoring regression scripts now explicitly Cancel/reopen dialogs around workspace changes; their engineering assertions remain intact. The older prototype unified/layout scripts describe superseded inline expansion and raw-reference expectations; the modal suite replaces those presentation checks.

**26 production screenshots were captured. Representative desktop, tablet and mobile views were visually inspected.** Review caught and corrected inherited drawing-grid overlap, focus-boundary escape, oversized focused dialogs, a hidden model-tools disclosure that capped tablet dock resizing, and a product action below the scroll area. The screenshot harness waits for visible model dimensions after relocation. This visual review supports layout/readability findings; workshop-user performance has not been measured.

| Requested view | Screenshot |
| --- | --- |
| Main workspace, 1590 × 990 | [Main desktop](ux-5ux7b2/main-desktop-1590.png) |
| Normal laptop, 1440 × 900 | [Laptop workspace](ux-5ux7b2/workspace-1440.png) |
| Tablet, 1024 × 768 | [Tablet workspace](ux-5ux7b2/workspace-1024.png) |
| Full BOM with the live model | [Full BOM](ux-5ux7b2/full-bom.png) |
| Full Schedule | [Ten-field Schedule](ux-5ux7b2/full-schedule.png) |
| Issues | [Issues dialog](ux-5ux7b2/issues.png) |
| Drawing review | [Actual sheet preview](ux-5ux7b2/drawing-review.png) |
| Drawing / optional same live model | [Drawing and model](ux-5ux7b2/drawing-live-model.png) |
| Readable drawing settings | [Drawing settings](ux-5ux7b2/drawing-settings.png) |
| Provisional material selection | [Provisional board](ux-5ux7b2/material-selection.png) |
| Versioned catalogue selection | [Recorded board versions](ux-5ux7b2/material-catalogue.png) |
| Advanced technical editing | [Advanced dialog](ux-5ux7b2/advanced-technical.png) |
| Source / revision details | [Source details](ux-5ux7b2/source-details.png) |
| Focused library administration | [Company/project library](ux-5ux7b2/library.png) |
| Legacy local tools | [Local tools](ux-5ux7b2/legacy-local-tools.png) |
| Model movement / explosion tools | [Model tools](ux-5ux7b2/model-tools.png) |
| Structured exact-variant disclosure | [Variant source records](ux-5ux7b2/structured-variant.png) |
| Mobile full inspection | [Mobile dialog](ux-5ux7b2/mobile-dialog.png) |
| Mobile sequential live model | [Mobile model](ux-5ux7b2/mobile-model.png) |
| Mobile drawing review | [Mobile drawings](ux-5ux7b2/mobile-drawings.png) |
| Mobile assembly/design controls | [Mobile parts](ux-5ux7b2/mobile-parts.png) |

The [verification manifest](5ux7b2-verification.json) records exact counts, build/browser, suite reports, capture sizes, the retry and engineering boundaries. Reports and build/lint logs are in [ux-5ux7b2/verification](ux-5ux7b2/verification/). Downloaded synthetic project files, original SVG comparisons and PDFs remain under `/private/tmp/draftelm-7b2-accepted`; they are not published or included as customer production files.

## Limitations and follow-up

Native dialogs are in-application modal surfaces, not OS windows. Presentation layout, dialog visibility, camera movement and selected sheet are session state, outside project schema v1. The table currently renders all occurrences; virtualisation can be considered for substantially larger supported projects. Chrome is verified; Safari/Firefox and a full assistive-technology audit are not covered. Exact-reference copying requires browser clipboard access. Manufacturing approval, authenticated company authority and verified cutting/finished sizes remain outside this phase.

Workshop-user task observation remains necessary to judge speed and discoverability. Further useful work includes sheet thumbnails, keyboard row traversal and user-configurable saved layout preferences, with explicit persistence contracts. No usability-superiority claim is made from automated tests alone.
