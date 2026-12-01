# Workshop schedule and issue-to-panel navigation — Phase 5UX.5D.1

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

**Phase 5UX.5D.2:** [Purpose-based drawing packages](purpose-based-drawing-packages.md) adds Workshop / Detailed Engineering / Custom, exact generated contents and linked review. Original output remains available; project schema v1 and drawing engines remain unchanged.

Schedule now presents the existing applied specification as short role summaries and expandable individual occurrences. The normal view has no horizontally scrolling ten-column table. The complete original ten-field dataset remains available under each occurrence and remains the source used by printed schedules/PDF.

## Workshop view

The four existing navigation groups remain Drawer fronts, Carcass panels, Back panel and Drawer boxes. Their existing Sides, Top & base, Fronts & rears and Bottoms roles are reused. Group/role filters change presentation only. Counts use actual occurrence quantities, not assumed equivalence or inferred manufacturing interchangeability.

Each role summary shows quantity, nominal blank dimensions with millimetres, applied material/version/code references, grain and edge-treatment information. Equal-looking summary values are counted for readability, but no occurrence or manufacturing variant is merged. When values differ, the summary shows separate values and an explicit indication to expand additional values. The reference retains 4 + 4 + 1 + 20 panels and 29 independently accessible occurrences.

Expanding a role reveals named physical occurrences. Each occurrence offers a single explicit Open in Panel Setup action, its own quantity, nominal size, material, grain, edge and finish summary. Expanding a role never selects a representative, changes the model selection or applies a group edit. Opening an occurrence updates the existing shared physical selection, so Design's inspector/viewer follows the same exact panel.

Full details expose all ten unchanged `MANUFACTURING_COLUMNS` and every original row cell. Further disclosures retain occurrence ID, source BOM ID, exact manufacturing variant reference, all applied requirements/evidence and pinned product/manufacturer/SKU information. Internal physical IDs are not the everyday row label.

L × W × T comes from the existing engine's nominal blank/BOM projection. It is **not** a verified cutting size with allowances, a finished size or a stock/process approval. Finished dimensions and part numbers remain Not specified wherever the existing domain says so. Screen edge labels explicitly use Face A at 0° and the existing physical mapper; editor inspection can use its retained face/rotation independently. Unknown edges never become explicit no treatment.

## Supported review evidence

The new projection consumes `validatePanelManufacturingDocument(...).diagnostics` and the current engine's `FurnitureResult.issues`. It does not infer new issues from every empty product facet or invent a manufacturing readiness percentage.

| Category | Actual evidence | Action policy |
| --- | --- | --- |
| Engineering blockers | Existing error-severity source or manufacturing diagnostics, including invalid geometry, stale source/panel binding, invalid references/evidence or incompatible values | Withhold current schedule rows and exact field links when the applied document is not current. Provide source/binding review and preserve diagnostic references. |
| Unverified / provisional source | Existing provisional-property warnings and source warning records, including unverified material, joinery, hardware, loads/stability assumptions | Link only where a supported physical property path establishes a category; source-wide facts use generic review. Populated catalogues never confer approval. |
| Specifications to review | Existing unresolved-property warnings for supported material, grade, grain, physical face/finish, edge and related metadata | Offer named exact occurrence actions. These are review items, not invented geometry blockers. |
| Informational notes | Existing info-severity engine notes, incomplete matching warnings and unresolved optional `grainMatching` / `otherRequirements` | Generic context review; no demand that optional continuity/additional notes be populated and no invented mandatory fields. An actual error still remains a blocker. |

Review items group repeated diagnostics for readability while retaining every original evidence record. The UI distinguishes item counts, affected physical panels and project-wide source items. Each expanded item retains origin, code, severity, message, physical reference/path and the revision proof. There is no lossy diagnostic replacement or hidden discarded exception.

The path adapter recognises `material` and its children, `grain`, exact encoded A/B face requirement/finish paths, and each occurrence's exact four physical edge-treatment paths. It checks the whole physical reference, not a fragile string suffix or displayed top/left label. Unknown paths, stock orientation, matching and additional requirements use generic context review. Known affected panels remain named; unknown or hardware-only identities remain in evidence rather than becoming arbitrary panel actions.

## Navigation without changing a proposal

`PanelNavigationRequest` is a transient UI intent carrying an optional exact physical occurrence, a material/grain/edge/face/finish/general destination, engineering revision, applied-document fingerprint and source-evidence fingerprint. The editor owner checks all three proof fields against live state before changing selection or task. Exact destinations additionally require a current valid applied document and a real physical occurrence. A generic source-review action remains available when engineering is invalid. An obsolete action cannot apply or silently rebind anything.

The existing forms stay mounted and remain the only draft owners. Navigation preserves Basic/Advanced mode, field values, undo state, Basic field mask, exact target scope and valid Apply review/consent. It can change the currently inspected physical edge and active decision, never the treatment itself. Focus opens only the relevant disclosure and scrolls to the control after the panel/task is visible.

For an issue on the currently displayed face, the relevant face or finish controls receive focus directly. If the issue concerns the opposite face, navigation focuses its named Face A/B selector and explains the destination. It **does not flip automatically**: that would change the view context and invalidate a checked proposal. The customer explicitly chooses the other face to inspect it; the existing view-change review invalidation then applies normally. This preserves both exact face identity and the earlier review safeguards.

Unknown/uneditable paths focus the selected panel's general context, or the source/binding status when no exact current occurrence is available. No panel is arbitrarily chosen for a multi-occurrence or project-wide issue. Opening an item never invokes Apply, changes approval, repairs a pin or resolves a diagnostic automatically.

## State and drawing architecture

- `src/manufacturing/schedulePresentation.ts` derives customer labels and role summaries from the existing validated property document, nominal BOM, physical topology and ten-field rows. Existing variant resolution remains unchanged.
- `src/manufacturing/reviewIssues.ts` derives classified evidence, exact supported destinations and revision proofs. It adds no engineering calculations or approval rules.
- `ManufacturingSchedule.tsx` owns only filters, disclosure/category state and the read-only presentation.
- `PanelManufacturingEditor.tsx` now owns the screen Schedule independently of DrawingPanel. This makes real stale/invalid-source issues visible even when drawing generation correctly withholds output. It already owns the source/applied specification and validates navigation there.
- `PanelPropertyForm`, `GuidedPanelSetup` and `focusManufacturingControl.ts` consume a minimal navigation intent. They reuse existing fields and never duplicate Apply logic or manufacturing state.
- DrawingPanel still owns drawing navigation/export presentation; drawing generation, profiles, ten-field printed rows and vector PDF engines are untouched.

Project-file schema stays **v1**. Schedule filters, expanded details and navigation intents are session-only; group/role summaries and issues reconstruct from saved authoritative data. Existing saved area, shared occurrence selection, applied properties, pins, drawing preferences, physical panel views and optional editor drafts still use the established project format. No competing project store, autosave claim, cloud service or supplier authority is introduced.

## Verification and evidence

`tests/schedulePresentation.test.ts` covers quantity/ID/BOM/ten-field preservation, dynamic drawer counts, provisional exceptions, verified-equivalence occurrence access, exact product versions/codes, horizontal/side/back/bottom edge labels, supported and unsupported diagnostic paths, optional information categories, complete diagnostic evidence, stale/invalid sources, hardware-only references, source/evidence/applied-proof invalidation, focus destination selection and schema-v1 reconstruction with deterministic 16-sheet drawing vectors.

`scripts/check-intelligent-schedule.mjs` exercises actual desktop/mobile/keyboard interactions: compact filters and counts; expanded full traceability; exact shared selection; material/grain/edge/face/finish focus in both modes; pending values, scope and checked review preservation; explicit opposite-face inspection; generic/stale-source review; applied versus draft data; real file downloads/Open; PDF stream comparison; and the unchanged reference package. The workspace regression's old table-shape assertions now check 29 occurrence records and 290 original field values, then explicitly expand the correct role before opening a panel.

Commands:

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test \
DRAFTELM_UX_BASELINE_PDF=/path/to/prior/reference-package.pdf \
node scripts/check-intelligent-schedule.mjs
```

Run browser checks after the build finishes. TypeScript also reads generated `.next/types`; a concurrent build can remove those files, so the final standalone type check runs after build completion. Final results and screenshots are recorded after verification below.

## Remaining usability limits

- Opposite-face issues require one explicit Face A/B choice so navigation can preserve a checked proposal. Changing that physical view still invalidates consent as before.
- Source verification, stock orientation, matching, unsupported process paths and optional extensions may offer generic context rather than an exact editable field. Existing data does not support inventing finer navigation.
- Large role/issue lists and full technical disclosures still require scrolling on mobile. There is no virtualised large-job view or measured workshop-user study in this phase.
- Filters/disclosures are not portable project preferences. Engineering values and supported pending drafts are portable; this phase does not expand the recovery contract.
- There is no release approval, cutting allowance, finished-size computation, CNC/DXF/DWG, supplier integration or change to the engine's manufacturing/purchasing exclusions.

A useful next phase is purpose-based drawing/package review with explicit output scope and an actual workshop usability study, using these linked review items without weakening occurrence traceability or output reconciliation.

## Retained screenshots

| Evidence | Capture |
| --- | --- |
| Compact four-group role summaries, review categories and filters | [Desktop Schedule](ux-5ux5d1/schedule-desktop.png) |
| Stacked Schedule without page-wide horizontal scrolling | [Mobile Schedule](ux-5ux5d1/schedule-mobile.png) |
| Original ten manufacturing fields and occurrence/BOM traceability | [Expanded occurrence](ux-5ux5d1/occurrence-detail.png) |
| Focused face review with retained pending draft and proposal scope | [Issue-to-editor destination](ux-5ux5d1/issue-navigation.png) |
| Stale source diagnostics with current rows and exact field links withheld | [Stale-source review](ux-5ux5d1/stale-source-issues.png) |
| Keyboard-expanded exact back occurrence and its own quantity/data | [Expanded mobile occurrence](ux-5ux5d1/expanded-mobile.png) |

Captures use the actual production application, including explicitly synthetic test values in isolated browser contexts. They are interface evidence, not supplier data, approval records or manufacturing release documents. The mobile regression also exercises an unbroken 180-character manufacturer code after Save/Open; the full reference is retained and the page stays within 390px.

## Final verification report

- **1,029 automated tests passed**: 986 baseline plus 43 new Schedule/evidence/navigation cases. Standalone TypeScript, ESLint and the Webpack production build passed.
- **48 Chrome check groups passed** against completed production artifacts: 6 new Schedule groups, 6 all-component, 6 compact, 8 guided, 14 workspace and 8 recovery groups. Desktop, 1280px smaller desktop, 390px mobile and keyboard paths passed; no browser runtime errors were reported.
- The 29 occurrences remain independently accessible; all **290 original field values** are retained. Group/role filtering changes no source quantities. A supported verified variant still exposes every physical occurrence; provisional and differing specifications are never merged.
- Actual material/grain/physical-edge/face/finish links focused the supported controls in Basic and Advanced. An existing three-target scope, pending Advanced values and checked Basic consent survived navigation. Opposite-face navigation focused its explicit selector without flipping; the customer's subsequent flip invalidated consent through the existing safeguard.
- Optional requirements remained informational, unknown/hardware-only paths remained generic, and stale source bindings withheld current rows and exact field actions. Returning to the original source retained drafts; no automatic carry-forward occurred.
- A real schema-v1 file restored applied specifications, the Schedule area, panel views and an optional pending editor draft. The pending value remained outside Schedule/PDF authority. Re-saved manufacturing/recovery data and regenerated applied PDF streams matched. Long unbroken manufacturer references remained intact and contained on mobile.
- All **16 reference SVG sheets and 16 A3 PDF vector/text streams matched** the prior phase. The reference retains 29 panel identities, 87 measurements, 26 core functional relationships, reconciled BOM/variant identities, preliminary status, `manufacturingReady=false` and unverified hardware excluded from approved purchasing.

The [complete manifest](ux-5ux5d1/verification.json) records the production build ID and each suite's report. Local demonstration downloads/PDFs remain in `/private/tmp/draftelm-5ux5d1/`; selected screenshots and the report are retained in the repository. No commits or pushes were performed.


## Phase 5D.5C.2 applied dimensions

The existing ten-field schedule now accepts the shared applied manufacturing projection. Finished U/V/T populates its existing field; prepared substrate, calculated initial blank, process/version and unverified status remain accessible in notes and compact occurrence details. Material/code, grain, matching, faces, edges and finish remain. Role summaries remain design navigation rather than manufacturing equivalence. Exact rows use refined applied variant references with conserved physical quantities.

New calculation/process issues reuse the existing views and source-checked navigation. Approval, stock/nesting and overall release blockers remain explicit. Drafts never affect applied rows. Printed unknowns remain Unresolved, and nominal geometry never becomes a trusted cutting blank. [Implementation and validation](5d5c2-manufacturing-output-integration.md).
