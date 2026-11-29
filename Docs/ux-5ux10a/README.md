# Phase 5UX.10A evidence

See the [implementation report](../5ux10a-manual-component-inspection.md) for ownership, composition, lifecycle, protection and limits. This directory retains concise representative screenshots and verification receipts; full generated screenshots, PDFs, downloads and logs remain under `/private/tmp/draftelm-10a`. Existing tracked evidence and drawing fixtures are preserved.

The browser harness runs actual Webpack production artifacts through local Playwright routing in Chrome. Phone evidence is viewport emulation, not physical-device testing. Decoded PDF streams and authoritative snapshots, rather than screenshots alone, verify geometry isolation.

Final build **`63iuFzj1D_a7sNOM-19_T`**: **1,220 tests**, TypeScript, lint and Webpack pass. Chrome **158.0.8127.37** passes **48 groups / 157 local captures** on that same build, with zero page/console/network errors: responsive/lifecycle 10, motion/original workspace 2, output isolation 1, preserved workflows 35. All 191 frozen application inputs match.

[Machine receipt](validation.json) · [source integrity](source-integrity.json) · [protected source/fixture hashes](protected-sources.json) · [engineering isolation](engineering-isolation.json) · [exact accepted 9C.1 output parity](accepted-9c1-parity.json).

Actual Chrome receipts: [responsive/lifecycle](responsive-browser.json), [motion/original workspace](motion-browser.json), [drawing isolation](drawing-browser.json), [preserved workflows](preserved-workflows-browser.json). These are distinct successful scopes on the same final build. Initial harness failures and complete raw artifacts remain local and are identified in the implementation report.

## Regenerate

Run from the repository root. Use an existing Playwright installation; no runtime dependency or lockfile change is required.

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build -- --webpack
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-10a/tests
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test node scripts/check-manual-inspection.mjs
node scripts/audit-manual-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_EVIDENCE_ROOT=/private/tmp/draftelm-10a/regression node scripts/check-manufacturing-corrections.mjs
```

TypeScript should run after a build has generated `.next/types`, or against existing generated types; do not run it while a build deletes/regenerates those types. Freeze `.next` during production browser checks. Change `DRAFTELM_PLAYWRIGHT_MODULE` for your available installation. `DRAFTELM_UX_ARTIFACTS` controls the new inspection harness output; `DRAFTELM_COMPILED_ROOT` controls the compiled verification modules. Chrome may need execution outside a restricted process sandbox.

No fixture regeneration is part of this phase. The existing correction/Customer fixtures and source hash evidence remain the accepted baseline. Standard check commands do not commit, push or publish.

## Representative visual evidence

| Capture | Evidence |
| --- | --- |
| Assembled reference | [1590-assembled.png](1590-assembled.png) |
| Manual controls / labelled world axes | [1590-controls.png](1590-controls.png) |
| Side panel · negative X/Z | [1590-side-negative-XZ.png](1590-side-negative-XZ.png) |
| Drawer front · negative Z | [1590-drawer-front-negative-Z.png](1590-drawer-front-negative-Z.png) |
| Top panel · positive XYZ | [1590-top-positive-XYZ.png](1590-top-positive-XYZ.png) |
| Independent signed offsets on three panels | [1590-multiple-positive-negative.png](1590-multiple-positive-negative.png) |
| Selected reset | [1590-reset-selected.png](1590-reset-selected.png) |
| All manual offsets reset | [1590-reset-all.png](1590-reset-all.png) |
| Camera orbit with displacement | [1590-orbit-displaced.png](1590-orbit-displaced.png) |
| BOM exact navigation | [1590-bom-navigation.png](1590-bom-navigation.png) |
| Linked drawing model and manual entry | [1590-linked-drawing-model.png](1590-linked-drawing-model.png) |
| 1440 × 900 controls | [1440-controls.png](1440-controls.png) |
| 1024 × 768 controls | [1024-controls.png](1024-controls.png) |
| 390 × 844 controls | [390-controls.png](390-controls.png) |
| 390 × 844 signed offsets | [390-multiple-positive-negative.png](390-multiple-positive-negative.png) |

The compact linked model can be expanded with its existing **Expand linked model** command. Its floating controls scroll within the narrow host. All numeric values remain keyboard accessible; longer values may require caret scrolling in very narrow fields. The desktop/tablet/phone screenshots are actual Chrome captures.

The movement SVG comparison ignores attribute ordering only: React may serialize `fill`/`transform` in a different order after reusing a text node. Attribute values, child order and text remain exact; every decoded PDF page stream compares exactly. Fresh final-build raw SVG strings and PDF streams separately match the fresh accepted 9C.1 baseline. See the verification receipts for the distinct checks.

The successful final run split the new harness using `DRAFTELM_MANUAL_SCOPE=responsive`, `motion` and `outputs`, with separate `DRAFTELM_UX_ARTIFACTS` destinations. The default `all` scope runs all three in one invocation. For a split audit, pass `DRAFTELM_DRAWING_ARTIFACTS=/private/tmp/draftelm-10a/outputs` to `scripts/audit-manual-inspection.mjs` while its primary artifact path points to the responsive downloads.
