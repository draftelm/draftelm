# Phase 5D.5C.2 evidence and regeneration

[Implementation report](../5d5c2-manufacturing-output-integration.md) · [validation receipt](../5d5c2-validation.json).

The implementation and browser checks use applied project inputs. All invented process examples remain unverified and non-production. Screenshots are actual Chrome captures at emulated viewport sizes; PDF images are rendered from actual exported vector pages with CoreGraphics/PDFKit. No physical device, print, manufacturer release or standards conformity is claimed.

The initial audit confirms 1,449 tests. The final full suite passes 1,485 tests, including 36 new integration tests. **82 browser groups / 129 captures** pass on final production build `MhtTy8QyVQ5JpZAr-iKNa`, with zero page/console/network errors and one active WebGL context per capture. The receipt records exact scopes and original report hashes rather than treating historical checks as fresh evidence. Fifteen selected images and two extracted PDF artifacts are retained here.

## Reviewed content and counts

| A3 first-angle scenario | Workshop | Detailed Engineering | Custom |
| --- | ---: | ---: | ---: |
| Inherited 5D.5C.1 reference | 12 | 17 | 16 |
| Current legacy API reference | 12 | 17 | 16 |
| Current live reference, unresolved applied process | 13 | 18 | 17 |
| Four applied illustrative D fronts | 18 | 27 | 18 |

The live reference adds a readable schedule continuation. Four applied fronts add exact component maps and stage/process information; Detailed adds supported rule/provenance/requirement tables. Standalone detailed continuations use the full drawing width. No blank dimensions replace geometry. Original 29 physical panels, 87 nominal measurements and 26 required core relationships remain. Old/new reference manufacturing variants remain conservatively 29 because layout compatibility is unresolved; quantities remain 29 exactly once.

Case D inspection confirms finished **600 × 400 × 18**, prepared **597 × 399.2 × 18**, initial blank **597.75 × 399.4 × 18 mm** across inspector, BOM, schedule, component SVG and actual PDF. A/B/C use the same source projection with the original expected numbers. Mirrored/rotated signed axes and conservative compatibility are covered by deterministic tests.

The original `tests/fixtures/manufacturing-corrections-v1.json`, historical drawing evidence and all Customer fixtures remain unchanged. The separate `tests/fixtures/manufacturing-output-integration-v1.json` was adopted after actual SVG/PDF review and unchanged engineering/Customer comparisons, not a blind golden replacement.

## Representative evidence

The selected files in this directory include the before process calculation, applied Size inspector, compact BOM and manufacturing details, schedule/linked selection, draft versus applied view, responsive dimensions, non-default project and actual Workshop/Detailed PDF pages. `outputs-audit.json` records exact source equality, package manifests, variant membership/quantities and unchanged Customer entities/decoded PDF streams for A3/A4 colour/monochrome and metadata. Original full-size collections remain outside Git.

| Evidence | Actual reviewed content |
| --- | --- |
| [Before calculation](before-process.png) | Inherited applied process inspection before output integration |
| [Size inspector](inspector-applied.png), [mobile dimensions](mobile-dimensions.png) | Same finished, prepared and initial blank values; mobile view after normal vertical scrolling |
| [Compact BOM](bom-compact.png), [manufacturing details](bom-manufacturing-details.png) | Compact presentation, exact quantities and expandable dimensions |
| [Schedule](schedule-manufacturing-details.png), [linked selection](linked-selection.png) | Dimensions accessible in the first visible column beside the retained model |
| [Draft preview](draft-preview.png), [unresolved requirements](unresolved-requirements.png) | Draft isolation, actionable process and release blockers |
| [Partial applied BOM](partial-applied-bom.png) | Known finished/prepared with explicitly unresolved blank |
| [Non-default project](non-default-project.png), [third-angle GA](projection-conventions.png) | Non-default source and actual projection arrangement |
| [Workshop PDF page](workshop-exported-component.png), [extracted PDF](workshop-component.pdf) | Actual Chrome export page 9 of 18; finished outline and separate stages |
| [Detailed PDF page](detailed-exported-component.png), [continuation](detailed-exported-continuation.png), [extracted PDF](detailed-component-and-notes.pdf) | Actual export pages 13–14 of 27; complete supported notes and full-width continuation |

The actual browser PDF check compares every captured component SVG text item to the corresponding actual downloaded PDF page, checks A3 media boxes and exact stage values, and renders selected source pages. PDF font bounds are also enforced by the export pipeline. Broader drawing-space utilisation and global balloon clearance remain deferred.

## Regeneration

Use the repository's installed dependencies:

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build -- --webpack
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-5d5c2/compiled
```

Run browser scripts **after the build completes**, keeping `.next` unchanged during the run. Existing installed Playwright is used without adding a project dependency. The path below is machine-specific; Chrome needs the normal local sandbox-launch permission.

```sh
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test node scripts/check-manufacturing-outputs.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_MANUAL_SCOPE=responsive DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/numeric node scripts/check-manual-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_DRAG_SCOPE=core DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/pointer-core node scripts/check-draggable-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_DRAG_SCOPE=outputs DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/pointer-outputs node scripts/check-draggable-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5c2/compiled DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/process node scripts/check-manufacturing-processes.mjs
node scripts/verify-manufacturing-output-pdfs.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/mobile-evidence DRAFTELM_OUTPUT_EVIDENCE_ONLY=1 node scripts/check-manufacturing-outputs.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/projection-evidence DRAFTELM_OUTPUT_EVIDENCE_ONLY=projections node scripts/check-manufacturing-outputs.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c2/partial-evidence DRAFTELM_OUTPUT_EVIDENCE_ONLY=partial node scripts/check-manufacturing-outputs.mjs
```

Numeric verification's renderer-startup allowance is now bounded at 30 seconds, matching the existing process verifier; all numeric, geometry, navigation and single-context assertions remain. A 5-second startup wait timed out under concurrent verification load without a page/console/network error. Initial development checks also identified and corrected projection input-freezing and hydration mismatches; only passing final reports are counted. Final pointer output verification uses the visible dialog header close control after downloads; projection verification reopens the existing navigation before opening Advanced settings. These correct test navigation and do not bypass application guards.

```sh
NODE_PATH="$PWD/node_modules" node scripts/audit-manufacturing-outputs.mjs
node scripts/render-manufacturing-output-evidence.mjs
```

The before/after audit requires the preserved inherited compiled 5D.5C.1 snapshot at `/private/tmp/draftelm-5d5c1/compiled`, or `DRAFTELM_BASELINE_COMPILED_ROOT` pointing to that snapshot. Its original source state was already uncommitted. Historical repository fixtures remain the durable checkpoint. The audit writes a **pending** fixture under `/private/tmp/draftelm-5d5c2/outputs`; it never automatically overwrites a golden fixture. The renderer is built from the existing `scripts/render-drawing-pdf.swift` when needed.

Large logs, compiled files, seeds, complete PDFs and screenshot collections remain at `/private/tmp/draftelm-5d5c2/`. The initial file-hash manifest is `initial-files.json`; no inherited file is missing. No commit or push was performed.
