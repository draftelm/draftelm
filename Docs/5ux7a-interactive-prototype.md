# Phase 5UX.7A — Interactive unified workspace prototype

The prototype is available in the real `/furniture` route. Open **`/furniture?workspace=unified`**, or click **Try light workspace** in the original interface. **Use original workspace** returns to the earlier UI without replacing the project, forms or Canvas. No commits or pushes are performed.

This is an evaluation prototype, not the full UX7B migration or a production release process. It uses an independently designed light neutral/teal shell and the existing tested engineering application.

## What works

1. Open the default reference and choose **Inspect**. The live model, bottom BOM dock and applied selected-panel inspector are visible together on desktop. The left tree shows **4 fronts / 4 main carcass / 1 back / 20 drawer-box panels**, including supported role subgroups.
2. In the dock, expand a group and click **Drawer 1 / Separate drawer front**. Only that physical occurrence turns yellow. The selected inspector names the same part and shows nominal dimensions, current material/pinned reference, grain, edges, finish and real review status. The model stays visible; no trip to Design is required.
3. Click **Drawer 2** in the actual 3D model. Its exact row becomes selected, its ancestors open and the dock scrolls locally to reveal it. The tree and inspector use that same ID. The automated Chrome test performs a real pointer pick; it does not invoke a selection callback to simulate the reverse interaction.
4. Group/role headers only expand. They do not select a representative or assert identical specifications. Exact BOM/occurrence/variant references remain available in each row's details. Unverified hardware remains separately labelled with approved purchasing quantity zero.
5. Use **Schedule** for the same complete ten-field manufacturing information, or **Issues** for the existing diagnostic categories. A supported issue selects its actual physical occurrence and focuses the corresponding existing material/grain/edge/face/finish controls. Unknown/project-wide facts use generic source review.
6. **Manufacturing** reveals the retained Basic/Advanced editor in the right column while the model and dock remain visible. This is the original editor, including product pins, physical face/edge diagram, proposals, field-specific scope, exceptions and reviewed Apply. It has not been duplicated or simplified by dropping technical behavior.
7. Drag the dock's top separator, or focus it and use Up/Down, Home/End. Collapse/Open and Maximise/Restore work. **Hide parts** collapses the tree content; Design dimensions/visibility are a separate disclosure. Existing movement/explosion tools remain available below the model/dock.
8. **Drawings review** puts existing purpose/contents controls beside a large real drawing preview. Workshop, Detailed Engineering and Custom, exact sheet order/count, draft markings, settings, issue navigation and PDF downloads remain functional. **Inspect in 3D** reveals the same Canvas alongside the document; it is not another disconnected model.
9. The existing **New / Open / Save project** functions remain authoritative. Save/Open v1 restores the engineering project, exact profiles/pins and optional pending drafts. Dock geometry and the feature flag are UI-only, not a new project schema.

Opening a field or changing a view never calls Apply. Changing the engineering source still invalidates stale bindings and dependent exports, rather than transferring earlier approval or pending proposals automatically.

## Evidence and research distinctions

| Evidence class | What it supports |
| --- | --- |
| Observed in the repository | The legacy Manufacturing tab hides the only Canvas. Legacy BOM lines can select multiple physical IDs, and the legacy drawer highlight policy expands to the parent drawer. Source, selection, manufacturing/editor and drawing owners already exist and are reused. The initial tracked tree was clean at commit `8730edd`; the two user briefs were untracked and preserved. |
| Supplied public-source competitor research | The provided report describes light contextual inspectors, focused technical work areas, exact part navigation and different documentation tasks. Those are product principles, not source code or a verified live competitor implementation. This coding phase did not repeat a hands-on competitor study or independently verify current pricing/features. |
| DRAFTELM design inference | A docked exact-occurrence BOM beside the live model should reduce cross-tab context loss. The original palette, grid layout, UI copy and same-canvas mini-model are this implementation's choices. Their usability benefit still requires workshop-user measurement. |
| Actually implemented and tested | Opt-in shell, exact bidirectional selection, local row scroll, read-only applied inspector, current issue focus, retained editor, resizable dock, drawing reflow, optional shared Canvas, existing file/PDF flows. |
| Deferred | Full theme migration, draggable/side docking, persisted layout, virtualisation, a dedicated drawing-thumbnail tree, sheet geometry picking, arbitrary per-occurrence export subsets, and production release approval. |

No competitor images, icons, source or proprietary screen assets are used in the application. The two supplied research/brief documents are retained as provided.

## Matching before/after screenshots

The **before** captures were taken from an untouched production build before source edits. Desktop pairs use **1440 × 1000**; mobile pairs use **390 × 844**. The principal pairs use the same default 900 × 850 × 500 mm, four-drawer project, first front selection and unapplied source-default specification. Layout and the intentionally corrected highlight policy differ. They are not claimed to be pixel-identical camera frames across different canvas sizes.

| View | Before | After |
| --- | --- | --- |
| Design, reference first front | [Original Design](ux-5ux7a/before-design.png) | [Unified Design](ux-5ux7a/after-design.png) |
| Manufacturing / default Basic setup | [Original setup](ux-5ux7a/before-manufacturing.png) | [Docked setup with model](ux-5ux7a/after-manufacturing.png) |
| Schedule/BOM inspection, shared first-front selection | [Original Schedule; model hidden](ux-5ux7a/before-inspect.png) | [Live model + exact BOM + inspector](ux-5ux7a/after-inspect.png) |
| Original 16-sheet drawing configuration | [Original Drawings](ux-5ux7a/before-drawings.png) | [Focused drawing review](ux-5ux7a/after-drawings.png) |
| Mobile Design | [Original mobile](ux-5ux7a/before-mobile-design.png) | [Stacked model/dock](ux-5ux7a/after-mobile-design.png) |
| Mobile inspection | [Original mobile Schedule](ux-5ux7a/before-mobile-inspect.png) | [Stacked exact inspection](ux-5ux7a/after-mobile-inspect.png) |
| Mobile Drawings | [Original mobile Drawings](ux-5ux7a/before-mobile-drawings.png) | [Mobile drawing review](ux-5ux7a/after-mobile-drawings.png) |

The before Schedule retains the original disclosure defaults: selection exists in shared state while exact rows may be collapsed and the model is hidden. The after BOM makes physical occurrence access explicit. File names and capture metadata distinguish the true pre-change build from the final prototype build.

Additional workflow evidence uses deliberately synthetic draft text and is labelled separately:

- [1280px simultaneous inspection](ux-5ux7a/after-smaller-desktop.png).
- [Checked three-panel review beside model/BOM](ux-5ux7a/after-reviewed-scope.png).
- [Issue-to-existing-editor focus](ux-5ux7a/after-issue-navigation.png).
- [Drawing review with the linked existing model](ux-5ux7a/after-drawings-linked-model.png).
- [Applied-only PDF view with an excluded pending draft](ux-5ux7a/after-drawings-pending.png).

The [verification manifest](5ux7a-verification.json) records actual tests/builds, screenshot paths and all production Chrome suite reports. Real local demonstration project files/PDFs stay in the temporary artifact directory; screenshots and the manifest are retained in the repository.

## State and engineering protection

See [unified-workspace-architecture.md](unified-workspace-architecture.md) for the component tree and state flow. Key safeguards remain:

- One existing source specification, generated result, applied occurrence document and shared selection. New components project them read-only.
- All 29 physical identities, 87 nominal measurements, 26 core relationships, BOM reconciliation, per-occurrence variants, face/edge identities, grain and pinned versions remain intact.
- The original UI retains its parent-drawer visual highlight policy; only the opt-in workspace uses exact selected IDs. Movement/construction calculations are unchanged.
- Manufacturing forms stay mounted. View/flag navigation retains pending values, scope, undo and valid Apply reviews. Open/New intentionally reset prior reviews and source-bound sessions as before.
- Issue actions recheck source revision, applied fingerprint and source-evidence fingerprint. Optional unknowns do not become invented blockers. Stale source/property bindings withhold current applied summaries and unsafe editing/export.
- Project schema v1 and drawing profile schema 3 are unchanged. UI dock sizing is not persisted. No generated mesh/BOM/PDF becomes a second project authority.
- PDF still uses only applied values from one captured document; generating or navigating never applies drafts. Preliminary markings, `manufacturingReady=false`, unverified compliance and hardware purchasing exclusions remain.

## Known usability gaps and next phases

| Follow-up | Recommendation | Estimated implementation risk |
| --- | --- | --- |
| UX7B — responsive shell hardening | Review with workshop users, then replace broad prototype colour overrides with scoped component tokens/container queries. Improve narrow manufacturing-inspector density and selectively consolidate repeated scope/group summaries. | Medium: styling is reversible, but moving retained forms or changing scopes could lose drafts/review state. Keep ownership/remount tests. |
| UX7B — docking | Add optional side dock, sidebar width resizing, better short-height behavior and an explicit UI-only persistence contract. Current dock supports bottom resize/collapse/maximise only; tree content collapses but sidebar width is fixed. | Medium: viewport/keyboard/focus and overflow risks; no engineering schema should be necessary. |
| UX7B — large jobs | Add measured list performance/virtualisation and search only when supported larger models justify it. Group roles remain derived from actual source. | Medium: selected hidden rows and exact occurrence navigation must remain accessible. |
| UX7B — feature transition | Keep original UI available until acceptance; resolve whether new reference jobs should start in Design or Inspect. Flag and dock preferences intentionally reset on reload/new session. | Low–medium: safe UI migration; file compatibility and native leave warnings remain regression gates. |
| UX7C — dedicated drawing studio | Add an intentional sheet/thumbnail sidebar, purpose/contents hierarchy, linked inspection controls and improved mini-model proportions. Prototype reflows the existing DOM; long options/evidence still scroll. | Medium–high: current selected-panel output scope and revision cancellation must stay truthful; preserve all reference vectors. |
| UX7C — richer drawing interaction | Sheet-to-panel picking only from actual renderer references, with explicit multi-occurrence choice; no guessed section/issue mapping. | High: geometry association and disclosure scope require separate tests; no new CAD editor is included now. |
| Workshop study | Measure exact-part identification, correct interpretation of nominal versus finished/cutting sizes, hidden exceptions and ability to explain Apply scope. | Low engineering risk; usability improvement is unmeasured until independent users participate. |

Additional prototype limits: desktop editor/inspector and large role lists use internal scroll; 390px deliberately stacks regions rather than keeping all three visible. Existing portal confirmation dialogs keep their original theme. Generic source/process/matching issues cannot acquire exact field targets without domain evidence. Some engine part names repeat for left/right members; expand exact occurrence/BOM details to distinguish these until a separate label audit in UX7B. The mini-model retains the current camera; use Reset view or ordinary zoom if its narrower pane crops the model. An occluded selected part is selected in the real scene but may require ordinary orbit/visibility controls to see its face; selection does not invent an X-ray mode or move the camera automatically. Original drawing profiles keep their historical inspection dependency; new package scope retains its prior all-edited behavior.

No approved construction families, cutting/finished-size arithmetic, nesting, kerf/allowances, hardware holes, CNC output, supplier integration or manufacturing release process is added.

## Changed implementation files

| Area | Files |
| --- | --- |
| Existing session, flag and shared task/selection integration | `src/components/furniture/FurniturePreview.tsx` |
| Exact prototype highlight, light background and rendered selection observation | `src/components/furniture/FurnitureCanvas.tsx` |
| Read-only projections and dock bounds/flag helpers | `src/components/furniture/unifiedWorkspace.ts` |
| Assembly/role navigation, selected applied summary, interactive dock | `UnifiedPartsTree.tsx`, `UnifiedInspector.tsx`, `UnifiedInspectionDock.tsx` in `src/components/furniture/` |
| Scoped original light layout/theme | `src/components/furniture/unified-workspace.css` |
| Existing applied owner, area handle and retained editor integration | `src/components/furniture/PanelManufacturingEditor.tsx` |
| Existing schedule evidence-only mode | `src/components/furniture/ManufacturingSchedule.tsx` |
| Common active-panel ARIA support | `src/components/furniture/WorkspaceTabs.tsx` |
| Presentation-only drawing reflow hooks | `src/components/drawings/DrawingPanel.tsx`, `DrawingReview.tsx` |
| New automated/production checks | `tests/unifiedWorkspace.test.ts`, `scripts/capture-unified-workspace-before.mjs`, `scripts/check-unified-workspace.mjs` |
| Documentation/evidence | This document, `Docs/unified-workspace-architecture.md`, `Docs/5ux7a-verification.json`, selected captures in `Docs/ux-5ux7a/` |

The two user-supplied research/brief files were already untracked at task start and were not overwritten or silently folded into implementation. No engine, project parser, BOM/variant derivation, geometry calculation or PDF/SVG generation engine was modified.

## Final verification report

- **1,063 automated tests passed**: the verified untouched baseline of 1,053 plus 10 focused new feature/projection/identity/source/recovery cases. Existing tests were not removed. Dock gestures, task changes, scene picking and view transitions are covered by actual browser interaction rather than implementation-mirroring unit cases.
- Standalone **TypeScript**, **ESLint** and the **Webpack production build** passed. The final build ID is recorded in the manifest.
- **67 Chrome check groups passed** on the final build: 11 unified-workspace, 14 original-workspace, 8 recovery, 8 drawing-package, 6 Schedule, 6 all-component, 6 compact and 8 guided groups. Existing regression scripts/thresholds were not loosened or changed for this phase.
- Actual scene material readback confirmed one exact selected occurrence. Real pointer picking selected D2, updated the row/inspector and scrolled only the dock. Back/side/top/box-bottom/rear selections, repeated active selection, non-selecting group disclosures and dynamic three-drawer 23-panel counts passed.
- The Canvas remained mounted across feature/task transitions. Pending Advanced text, a three-target Basic scope and checked review consent survived real issue navigation. Returning from original-UI task changes followed the correct current task. Open restored pending values without restoring old consent or applying them.
- All **16 original SVG sheets and 16 A3 PDF vector/text streams matched** the previous phase. Workshop 11, Detailed Engineering 15 and original 16 reference counts remain supported; old package/recovery/selection and revision-cancellation regressions passed.
- Source-change withholding, actual physical face/edge focus, pinned product versions, per-occurrence exceptions, safe Apply and full schema-v1 recovery passed the existing suites. Reference **29 / 87 / 26**, reconciled BOM/variants, false readiness/compliance and purchasing exclusions remain intact.
- The prototype reported **zero runtime errors, console errors and failed requests**. The isolated browser harness serves actual root/furniture RSC prefetch artifacts so it does not create or filter away artificial 404 errors when showing the original navbar.
- **23 PNGs** are retained: seven genuine pre-edit captures and sixteen final prototype/workflow captures. Seven reference comparison pairs have identical viewport dimensions, asserted directly from their PNG headers.

The [complete machine-readable report](5ux7a-verification.json) includes all eight suite reports, actual build IDs, exact changed-file list, comparison paths and known deferrals. The [architecture document](unified-workspace-architecture.md) records owners and selection flow. No commits or pushes were performed; the two supplied input documents were preserved.
