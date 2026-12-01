# Complete project saving and recovery — Phase 5UX.4

**5D.5C.1 process configuration update:** [Process workflow and persistence](5d5c1-manufacturing-process-configuration.md) adds saved process profiles to the existing catalogue and applied exact assignments/overrides to the manufacturing session. Save/Open retains immutable historical pins and recomputes calculations without approval. Old schema-v1 files remain supported; previous strict applications reject extension-bearing files safely. Panel draft recovery and atomic replacement remain unchanged. Unfinished process profile/assignment forms are retained within the current session but are explicitly excluded from file recovery, alongside existing unfinished library forms and undo/consent history.


**Phase 5UX.5D.2:** [Purpose-based drawing packages](purpose-based-drawing-packages.md) adds Workshop / Detailed Engineering / Custom, exact generated contents and linked review. Original output remains available; project schema v1 and drawing engines remain unchanged.

**Phase 5UX.5D.1 update:** [Workshop Schedule and issue navigation](intelligent-manufacturing-schedule.md) adds concise role summaries, exact occurrence detail/actions and evidence-backed review links. The original ten-field dataset, manufacturing variants, drawing/PDF engines and project schema v1 remain unchanged. Earlier descriptions of the dense screen table are historical.

**Phase 5UX.5C compatibility:** Project schema remains 1. [Four-group manufacturing navigation](all-component-manufacturing.md) and structural role views derive from saved physical IDs. Older broad carcass/box draft scopes are preserved exactly by the existing import boundary; Basic flags cross-role scopes and requires explicit narrowing before review/Apply. Applied data, pins, drawing settings and draft fields are not migrated or discarded.

The furniture route now offers **New project / Open project / Save project** at project level, beside an editable name, downloaded revision and unsaved-change indication. Save downloads a portable `.draftelm.json` file. There is no automatic browser backup, cloud storage, account or database.

See [project-file-format.md](project-file-format.md) for the exact schema, exclusions, limits and compatibility policy.

## Customer workflow

1. Give the project a name and work in Design or Manufacturing as before.
2. Use **Save project** to download the full applied project: source cabinet configuration, occurrence properties, exact catalogue pins/library versions and current drawing settings.
3. If panel drafts exist, applied-only saving warns and asks before excluding them. Cancelling keeps everything. Downloading an applied-only file keeps the unsaved indication while those drafts remain.
4. To make pending panel edits portable, expand **Save options & recovery** and choose **Include pending panel drafts (uncommitted)**. This does not apply or approve them. The option explicitly describes session-only exclusions.
5. Use **Open project** to select a local file. Validation happens before replacement. Preview shows the saved project name, drawer-chest family, dimensions, count, revision/time and unresolved manufacturing/draft warnings. **Keep current work** or Escape cancels. **Replace current project** restores the complete candidate in one session replacement.
6. **New project** asks before replacing current work with the reference 900 × 850 × 500 mm, four-drawer chest and a new project ID.

File names derive from the project name with a safe `.draftelm.json` suffix. “Matches downloaded project” means the application requested a download of those inputs; the browser/user still controls where the file is retained. A failed save does not mark work saved. Older downloaded revisions remain ordinary separate files; there is no recent-project archive.

## State ownership in plain English

The older `src/state/projectState.ts`, `ProjectContext` and `sessionManager` belong to the home-page mechanical-part prototype. They are not furniture state and are not reused as a competing store.

`FurniturePreview` still owns the furniture source and dimensions, current project identity, shared selection and workspace. It now retains the complete loaded source specification rather than recreating default construction settings on every edit.

`PanelManufacturingEditor` still owns applied manufacturing properties, catalogue collection, synthetic provenance and panel views. Drawing settings moved one level up from its DrawingPanel into this same editor, so file saving reads the live profile rather than a separate browser preference key. DrawingPanel renders/edits that one controlled profile. PanelPropertyForm and GuidedPanelSetup remain the draft owners; a small recovery snapshot registry lets the project capture their current pending data. It does not store or independently edit applied engineering values.

The editor exposes a snapshot handle. Save captures the existing owners synchronously, validates that snapshot, serializes portable bindings and downloads it. Parsing does not mutate any React state, browser key or saved file. Open regenerates and validates a candidate off to the side. A single confirmed parent-session replacement remounts the existing owners with that candidate; there is no intermediate mixture of old dimensions and new properties. Remounting also invalidates old reviews and current PDF export effects; generated outputs are rebuilt against restored source/specification.

Engineering source revisions remain the existing canonical engine revisions. File revision counts explicit save requests. Drawing revision remains the customer's drawing-profile field. They are intentionally independent.

## Draft and change semantics

The ordinary editor still requires Apply/review for engineering changes. Optional recovery restores uncommitted field values, matching text, physical edge and scopes, never a prior Apply command or checked approval. A restored incomplete value can remain incomplete until corrected. Stale recovery is rejected with the whole file; there is no automatic carry-forward.

Form undo history starts fresh on Open. Subsequent edits can be undone; Restore applied values restores the file's committed occurrence. Basic/Advanced and workspace switching continue to retain current session drafts.

The unsaved indicator compares source inputs/name and the editor snapshot, including applied properties, catalogue versions, drawing settings, panel views, editor task/mode and pending recovery snapshots. Selection/workspace are captured for reopening but do not independently dirty the project. Dimension-only changes now participate in native unload warnings and ordinary-link navigation confirmation. A properties-only browser save cannot clear the full-project unsaved state.

There is no draft autosave. Crashes cannot recover edits that were never downloaded. Native beforeunload warnings are browser-controlled; same-document browser-history navigation is not a durable recovery mechanism. Keep the downloaded project file.

## Existing local tools

Properties-only, catalogue and drawing-preference browser Save/Load controls remain available under their existing details sections. Their copy still states their scope. They do not stand in for Save project and do not overwrite a downloaded project file. Open does not write those independent browser keys or merge unrelated libraries automatically.

Legacy edging presets are reusable browser proposals. Their selected field values are represented in applied/draft panel data; the separate saved preset collection is not a project configuration authority and is not migrated in this phase.

## Engineering safeguards

The geometry formulas, physical IDs, local face/edge mappings, variant resolver, reviewed Apply paths and BOM engine are unchanged. The reference remains 29 panels, 87 nominal measurements and 26 core functional relationships; generated drawings/PDF remain preliminary. `manufacturingReady=false`, compliance unverified, and all unverified hardware excluded from approved purchasing remain enforced by the existing engines and profile validation.

A stale geometry-bound applied document cannot be saved as a recoverable current project. Use the existing explicit identity/orientation review and provisional carry-forward, or return to its original dimensions. Saving never invents a rebase or approval. A stale pre-example restoration snapshot likewise prevents a misleading complete save; exit/reset the example and resolve source state first.

## Verification

Pure tests in [projectFile.test.ts](../tests/projectFile.test.ts) exercise exact round trips, multiple dimensions/counts, custom construction/hardware identity, exact older pins and per-occurrence differences, grain-match groups, company/profile/projection/revisions, incomplete draft inclusion/exclusion, synthetic restoration, malformed/oversized/deep/unsafe JSON, unknown fields, invalid units/numbers/counts, future schemas, source mismatches, missing/duplicate panel IDs, missing/stale/conflicting catalogue pins and stale draft bindings. Deterministic regeneration compares all reference drawing vectors as well as BOM and manufacturing variants.

[check-project-recovery.mjs](../scripts/check-project-recovery.mjs) runs Chrome against production Webpack artifacts, downloads actual files, changes cabinet dimensions/count, reopens the files, checks exact products/exceptions/profile/drafts and compares applied PDF vector streams. It also checks failed/cancelled replacement, native dimension-only warning, New project, invalid typed input, small-screen overflow and keyboard/modal behaviour. Existing compact/guided/workspace checks provide regression coverage.

Commands:

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-project-recovery.mjs
```

Browser outputs default to a temporary `draftelm-project-recovery` directory. Delivery verification results are recorded after running the finished build; historical test/browser counts are not substituted for new checks.

## Limits and future work

- Only the implemented drawer-chest family, current source schema/engine recipe, catalogue v1 and drawing schema 3 are supported. Files from future incompatible versions reject; no legacy cabinet reconstruction is guessed.
- Only valid current applied engineering snapshots can be saved. Invalid typed inputs and stale applied bindings must be resolved first; saving is not a recovery journal for invalid source edits.
- Undo history, unfinished reusable-product/preset forms, camera/visibility, drawer/explosion motion, selected drawing sheet and reusable legacy preset collections are not portable. Complete product authoring into a library version before saving.
- Local files do not authenticate companies, suppliers, verification evidence or manufacturing approval. No supplier lookup, CNC/DXF/DWG, new engineering rules or external integrations are added.
- Download delivery is browser-controlled. There is no atomic filesystem overwrite, automatic backup, crash recovery, cloud sync, concurrent editing or external-account recovery.

## Delivery files

| Area | Changed files |
| --- | --- |
| Typed portable format and deterministic validation/rehydration | `src/project/projectFile.ts` |
| Project-level file actions, preview, replacement consent and dirty guards | `src/components/furniture/ProjectFileControls.tsx`, `src/components/furniture/FurniturePreview.tsx` |
| Existing state owners and draft recovery hooks | `src/components/furniture/PanelManufacturingEditor.tsx`, `PanelPropertyForm.tsx`, `GuidedPanelSetup.tsx` |
| Controlled drawing preferences and cancellation on session replacement | `src/components/drawings/DrawingPanel.tsx` |
| Public existing recipe identifier; no formula change | `src/furniture/revision.ts` |
| Automated and real-file browser checks | `tests/projectFile.test.ts`, `scripts/check-project-recovery.mjs` |
| Documentation | This document, `project-file-format.md`; implementation notices in `compact-visual-manufacturing.md` and `ux-redesign-execution-plan.md` |
| Browser evidence | [verification.json](ux-5ux4/verification.json), [desktop](ux-5ux4/project-desktop.png), [390px mobile](ux-5ux4/project-mobile.png) |

The finished production build passed **36 Chrome check groups**: 8 project-file recovery, 6 compact manufacturing, 8 guided manufacturing and 14 workspace groups. Actual project files were downloaded and reopened. A 1000 × 900 × 550 mm, three-drawer project restored 23 panels, exact company product version/code, an occurrence exception, first-angle Engineering settings and **two independent Basic/Advanced drafts**. Draft confirmation did not recover; subsequent Undo/Restore worked. Applied PDF vector streams matched across restoration, while pending edits stayed outside those outputs. Open during a held lazy PDF export cancelled the obsolete download.

The unchanged reference was compared against the prior 5UX.5B artifacts: **all 16 SVG sheets and all 16 A3 PDF vector/text streams matched**. No browser runtime errors were reported. Cancelled picker/preview, corrupted/future files, missing pins/occurrences, New project, invalid typed input, dimension-only leave/unload warnings, keyboard focus/modal Escape, 390px containment and existing workspace transitions passed. Generated files remain in the temporary browser-artifact directory; the manifest and representative screenshots above are retained in the repository.

Final automated validation: **908 tests passed** (852 historical + 56 project-file cases), TypeScript passed, ESLint passed, and the Webpack production build passed. No commits or pushes were performed.
