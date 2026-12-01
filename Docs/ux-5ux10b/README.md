# Phase 5UX.10B evidence

[Inspected gallery](index.html) · [Machine receipt](validation.json) · [Engineering isolation](engineering-isolation.json) · [Source integrity](source-integrity.json)

[Implementation and limitations](../5ux10b-draggable-component-inspection.md). The concise gallery and machine receipts live here; exhaustive generated evidence, early attempts, raw vectors/PDFs and downloaded projects remain local at `/private/tmp/draftelm-10b/`. Historical tracked evidence is preserved. No fixture is rewritten.

## Regenerate

Use the installed Playwright/Chrome tools; the application gains no new dependency. Set `DRAFTELM_PLAYWRIGHT_MODULE` to your installed `@playwright/test` entry. The current local installation is `/private/tmp/draftelm-9c-tools/node_modules/@playwright/test`.

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build -- --webpack
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-10b/tests
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_DRAG_SCOPE=core DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-10b/pointer node scripts/check-draggable-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_DRAG_SCOPE=outputs DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-10b/pointer-outputs node scripts/check-draggable-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-10b/tests DRAFTELM_MANUAL_SCOPE=all DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-10b/manual-final node scripts/check-manual-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_EVIDENCE_ROOT=/private/tmp/draftelm-10b/preserved node scripts/check-manufacturing-corrections.mjs
```

The original run can regenerate concise receipts and the gallery with `node scripts/audit-draggable-inspection.mjs` after all four final reports are available at the receipt paths (`pointer`, `pointer-outputs`, `manual-final`, `preserved/browser`). Its initial hashes/baseline downloads must be retained; do not substitute a new source state for the recorded before state.

Do not rebuild while a production browser suite is running. Optional `DRAFTELM_DRAG_SCOPE=drag|responsive|linked|outputs` runs individual pointer-suite sections; `core` combines the first three, and `all` also runs the output comparison. All translation checks use real Playwright mouse movement over raycast axis handles. Cancellation tests deliberately deliver cancellation/blur/native capture events; they do not substitute a numeric setter for translation. Drawing isolation compares every Manufacturing/Customer SVG and decoded PDF page stream before/after actual dragging. Fresh geometry is generated from downloaded specification and compared with observed mesh transforms.

The gallery uses desktop mouse testing and 390px viewport emulation. Physical-device touch dragging is not implemented or claimed. Numeric movement remains the mobile fallback. Temporary artifact storage can be removed by the operating system; archive exhaustive local evidence separately if needed.
