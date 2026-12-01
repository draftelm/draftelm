# 5D.5C.1 representative production evidence

All screens are actual production Webpack Chrome captures with invented, explicitly unverified test inputs. They are not supplier records or approval evidence. One active retained WebGL context was checked for every capture. The selected images were inspected for status, stage labels, physical identity, scope, wrapping and scroll behaviour.

| Evidence | Shows |
| --- | --- |
| [1440 · process library](screens/1440-process-library.png) | Immutable v1/v2 definitions, local namespace and blocked production status |
| [1590 · new draft](screens/1590-new-draft.png) | Original focused authoring form and missing requirements |
| [1590 · applicability](screens/1590-profile-applicability.png) | Exact material/thickness, explicit family, unchanged surfaces and source revision |
| [1590 · edge parameters](screens/1590-edge-parameters.png) | Independent physical E3/E4 product, build-up, preparation and domains |
| [1590 · Basic assignment](screens/1590-basic-assignment.png) | Concise profile/version selection, exact scope and non-production preview |
| [1590 · group review](screens/1590-group-review.png) | Exact physical contributions, reviewed scope and preserved individual exception |
| [1590 · restored applied calculation](screens/1590-restored-calculation.png) | Actual Open, separate applied stages, raw/finished thickness, overrides and E1–E4 contributions |
| [1590 · missing preparation](screens/1590-missing-preparation.png) | Finished/prepared known, initial blank unresolved, missing E4 distinct from zero |
| [1024 · Basic assignment](screens/1024-basic-assignment.png) | Smaller desktop form and retained workspace |
| [390 · Advanced inspection](screens/390-advanced-inspection.png) | Emulated phone wrapping, signed frame and independently scrollable dialog |

Fresh machine receipts:

- [Overall validation](../5d5c1-validation.json)
- [Process browser interactions](process-browser.json)
- [Focused visual checks](visual-browser.json)
- [Numeric XYZ/output regression](numeric-browser.json)
- [Draggable XYZ/cancellation regression](pointer-browser.json)
- [Independent inherited/current engineering and output comparison](output-isolation.json)
- [Source and historical evidence preservation](source-integrity.json)

The full temporary runs retain additional captures, actual project downloads and logs under `/private/tmp/draftelm-5d5c1/`; they are deliberately excluded from Git. No historical tracked evidence was removed. Mobile is Chrome viewport emulation, not a physical touch-device or manufacturer acceptance claim.

Reproduce with the existing local Playwright tooling, a separately compiled inherited baseline, and production build:

```sh
npm test
npm run lint
npm run build -- --webpack
npx tsc --noEmit
npx tsc -p tests/tsconfig.json --outDir /private/tmp/draftelm-5d5c1/compiled
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-manufacturing-processes.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_PROCESS_EVIDENCE_ONLY=1 DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c1/evidence node scripts/check-manufacturing-processes.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5c1/compiled DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c1/numeric node scripts/check-manual-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5c1/compiled DRAFTELM_DRAG_SCOPE=drag DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5c1/pointer node scripts/check-draggable-inspection.mjs
NODE_PATH="$PWD/node_modules" DRAFTELM_BASELINE_COMPILED_ROOT=/path/to/inherited/compiled node scripts/verify-process-output-isolation.mjs
```
