# Phase 5UX.8C.1 — before/after evidence

The professional shell is the default `/furniture` view. Original interface: Project tools → Use original workspace, or `/furniture?workspace=legacy`. No commit or push was performed.

[Implementation report](../5ux8c1-professional-workspace-shell.md) · [feature matrix](../feature-preservation-matrix.md#phase-5ux8c1-implemented-relocations) · [116-entry ledger](feature-coverage.json) · [verification manifest](validation/verification.json).

## Results

Baseline **1,098 tests**, final **1,099 passed** (one additional URL/default precedence test); TypeScript, lint and production Webpack build pass. Final build: `ST78jCyLk8CJclnMwUJTH`. The shell suite passed **19 browser groups**; the existing physical-traceability suite passed **14 groups** against the same build.

Captured **31 before** and **35 shell after** screenshots, with **31 matching pairs**, plus 18 traceability screenshots. Shell captures have no document overflow at 1590×990, 1440×900, 1024×768 and 390×844. Tools retain canvas bounds/pose; furniture surfaces use one active WebGL context. Final receipts record no page, console or network errors.

[Shell browser receipt](after/verification.json) · [physical traceability receipt](physical-traceability/verification.json) · [test log](validation/tests.log) · [TypeScript](validation/typescript.log) · [lint](validation/lint.log) · [Webpack build](validation/build.log) · [baseline tests](validation/baseline-tests.log).

## Matched screenshots

| Viewport | State | Before | After |
| --- | --- | --- | --- |
| 1590 × 990 | design | [Before](before/1590-design.png) | [After](after/1590-design.png) |
| 1590 × 990 | toolbar | [Before](before/1590-toolbar.png) | [After](after/1590-toolbar.png) |
| 1590 × 990 | construction | [Before](before/1590-construction.png) | [After](after/1590-construction.png) |
| 1590 × 990 | inspector | [Before](before/1590-inspector.png) | [After](after/1590-inspector.png) |
| 1590 × 990 | model-tools | [Before](before/1590-model-tools.png) | [After](after/1590-model-tools.png) |
| 1590 × 990 | manufacturing | [Before](before/1590-manufacturing.png) | [After](after/1590-manufacturing.png) |
| 1590 × 990 | bom | [Before](before/1590-bom.png) | [After](after/1590-bom.png) |
| 1590 × 990 | drawings | [Before](before/1590-drawings.png) | [After](after/1590-drawings.png) |
| 1440 × 900 | design | [Before](before/1440-design.png) | [After](after/1440-design.png) |
| 1440 × 900 | toolbar | [Before](before/1440-toolbar.png) | [After](after/1440-toolbar.png) |
| 1440 × 900 | construction | [Before](before/1440-construction.png) | [After](after/1440-construction.png) |
| 1440 × 900 | inspector | [Before](before/1440-inspector.png) | [After](after/1440-inspector.png) |
| 1440 × 900 | model-tools | [Before](before/1440-model-tools.png) | [After](after/1440-model-tools.png) |
| 1440 × 900 | manufacturing | [Before](before/1440-manufacturing.png) | [After](after/1440-manufacturing.png) |
| 1440 × 900 | bom | [Before](before/1440-bom.png) | [After](after/1440-bom.png) |
| 1440 × 900 | drawings | [Before](before/1440-drawings.png) | [After](after/1440-drawings.png) |
| 1024 × 768 | design | [Before](before/1024-design.png) | [After](after/1024-design.png) |
| 1024 × 768 | toolbar | [Before](before/1024-toolbar.png) | [After](after/1024-toolbar.png) |
| 1024 × 768 | construction | [Before](before/1024-construction.png) | [After](after/1024-construction.png) |
| 1024 × 768 | inspector | [Before](before/1024-inspector.png) | [After](after/1024-inspector.png) |
| 1024 × 768 | model-tools | [Before](before/1024-model-tools.png) | [After](after/1024-model-tools.png) |
| 1024 × 768 | manufacturing | [Before](before/1024-manufacturing.png) | [After](after/1024-manufacturing.png) |
| 1024 × 768 | bom | [Before](before/1024-bom.png) | [After](after/1024-bom.png) |
| 1024 × 768 | drawings | [Before](before/1024-drawings.png) | [After](after/1024-drawings.png) |
| 390 × 844 | design | [Before](before/390-design.png) | [After](after/390-design.png) |
| 390 × 844 | toolbar | [Before](before/390-toolbar.png) | [After](after/390-toolbar.png) |
| 390 × 844 | construction | [Before](before/390-construction.png) | [After](after/390-construction.png) |
| 390 × 844 | model-tools | [Before](before/390-model-tools.png) | [After](after/390-model-tools.png) |
| 390 × 844 | manufacturing | [Before](before/390-manufacturing.png) | [After](after/390-manufacturing.png) |
| 390 × 844 | bom | [Before](before/390-bom.png) | [After](after/390-bom.png) |
| 390 × 844 | drawings | [Before](before/390-drawings.png) | [After](after/390-drawings.png) |

## Transaction evidence

- [workflow-reviewed-scope (1440px)](after/1440-workflow-reviewed-scope.png)
- [workflow-advanced-retained (1440px)](after/1440-workflow-advanced-retained.png)
- [workflow-mobile-component (390px)](after/390-workflow-mobile-component.png)
- [workflow-mobile-model (390px)](after/390-workflow-mobile-model.png)

## Drawing preservation

All sixteen original reference SVG **strings** and decoded PDF page vector/text streams compare equal to the new before baseline; Workshop 11 and Detailed Engineering 15 PDF page streams also compare equal. PDF creation metadata is excluded. Original output recipes/templates/algorithms and existing fixtures were not changed.

[Before SVG strings](before/reference-svgs.json) / [After SVG strings](after/reference-svgs.json) · [Before Custom PDF](before/reference-custom.pdf) / [After Custom PDF](after/reference-custom.pdf) · [Before PDF streams](before/reference-pdf-streams.json) / [After PDF streams](after/reference-pdf-streams.json). All generated PDFs remain draft/preliminary and are not licensed standards copies.

## Visual review and limits

Desktop review checks compact toolbar hierarchy, muted workflow accents, direct construction inputs, flatter occurrence tree, readable inspector labels and a large framed model. At 1024px the model tools wrap into rows; controls remain reachable. At 390px the Manufacturing Component surface uses available height and the separate Model surface supports real inspection, replacing the former thin model strip. Large tables and long editor/technical content retain deliberate internal scrolling. Phone fit-page drawings need the existing zoom/fit-width tools for technical reading.

The original 8B documents and evidence remain intact except the requested matrix update. The manifest verifies protected engineering/drawing/project source hashes and the unchanged post-build input hashes. Earlier exploratory failures are kept under [initial attempts](validation/initial-attempts/): a probe used the wrong cancellation label, a zero-sized hidden mobile host prevented renderer initialisation, and initial disabled text measured 4.48:1. The implementation fixes host sizing and contrast. A later probe measured a canvas before the retained-host resize had settled; the check now waits for canvas/host agreement before comparing Model Tools bounds. Final production receipts are separate and passing.

This is local production-artifact browser validation using Chrome/software WebGL, with isolated sessions and viewport emulation. It does not validate a deployed service, physical phone or assistive technology. The source-retained coverage ledger does not pretend every deep legacy field received a new individual browser test. Standards verification remains pending; no BS 8888 conformity is claimed.

## Repeat final checks

Use an existing Playwright installation; none was added to the application. Do not rebuild while a browser suite is reading `.next`. The before capture flag is for the preserved original build, not the new implementation.

```sh
npx tsc --noEmit --pretty false
npm run lint
npm test
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-professional-shell.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_UX_ARTIFACTS=Docs/ux-5ux8c1/physical-traceability node scripts/check-physical-traceability.mjs
```
