# Phase 5UX.9B verification receipts

28–29 November 2026. Actual inherited uncommitted state was the baseline; earlier phases were not reset or rewritten. [Implementation report](../../5ux9b-customer-drawing-generation.md) · [visual gallery](../index.html).

## Automated and production checks

| Check | Evidence |
| --- | --- |
| Baseline: 1,109 tests passed | [baseline-tests.log](baseline-tests.log) |
| Final: 1,135 tests passed; 26 new Customer cases | [tests.log](tests.log) |
| TypeScript | [typescript.log](typescript.log); empty output on success |
| ESLint | [lint.log](lint.log) |
| Webpack production build | [build.log](build.log); final build `hpKMHOAebclzIcii_aj-q` |
| Production Chrome: 29 check groups, 97 after captures, zero page/console/network errors | [actual final receipt](../after/verification.json), [browser.log](browser.log) |
| Exact original Manufacturing output comparison | Final receipt packages; before/after `reference-svgs.json`, `reference-pdf-streams.json`, `workshop-pdf-streams.json`, `detailed-pdf-streams.json` |
| All 116 inventory entries | [current coverage ledger](../feature-coverage.json), original matrix and historical C3/9A evidence |
| Source/commands and file preservation | [source-authority.json](source-authority.json), [repository-integrity.json](repository-integrity.json), [initial hashes](initial-file-hashes.json), [initial status](initial-git-status.txt) |
| Exact Customer PDF provenance and vector checks | [customer-pdf-audit.json](customer-pdf-audit.json) |

Chrome loads the actual completed Webpack HTML, JS, CSS and fonts through local request routing. It verifies production browser interactions and downloads, not deployment/hosting. It uses the pre-existing external Playwright installation and installed Chrome; no package dependency was added. Google Chrome 158 with a software renderer is used. All four required sizes are exercised: 1590×990, 1440×900, 1024×768, and 390×844.

The current receipt is authoritative for build ID, check/capture counts, errors, exact package comparisons and actual Customer PDF pages/sizes. Earlier unsuccessful harness attempts and the successful pre-footer build are separately retained under `initial-attempts/`; they are not final evidence. The final suite asserts every standalone arrangement/interior's appearance label and every compact model command's actual bounds, in addition to the complete preceding source/draft/profile/persistence/Manufacturing checks.

Source accounting covers all existing controls, while production checks execute representative shared workflows. This does not claim individual reauthoring of every optional advanced field or physical-device/screen-reader validation. The prior inspector suite exercises exact scope, consent, per-occurrence exceptions, pending fields, catalogue pins, real ray picking, all seven categories, mirrored physical mappings, file recovery and original-workspace retention.

## Real generated and downloaded PDFs

[Generated manifest](../generated/manifest.json) records seven deterministic source cases: reference A3, reference A4, three drawers, five drawers, monochrome, synthetic customer metadata and synthetic applied catalogue material. Each contains three real generated sheets, SVG from the actual React sheet renderer, an actual vector/text PDF, exact view/omission identities and separate Customer entity hashes. The new golden is `tests/fixtures/customer-drawings-v1.json`; the original `purpose-drawing-packages-v1.json` is unchanged.

Each fixture's `pdf-render/` contains actual PDF page rasters, physical page-size/dpi records and extracted PDF text. The PDF audit decodes its actual embedded provenance, compares exact project/preferences against the manifest, checks view identities and confirms no raster image objects. These checks complement source/scale/visibility tests; they are not inferred from screenshots. Configured A4 may leave sparse continuation pages or split a small paragraph; this observed layout limitation is recorded in the main report, rather than hidden by the passing tests.

[Browser PDF render receipt](browser-pdf-renders.json) records six downloads and 17 actual rendered pages, in addition to the 21 fixture pages. Real production downloads also reside under `after/customer-*.pdf`, with separate renders under `after/pdf-renders/`. A configured A4 package can have additional material/notes continuation pages; actual page counts, not a fixed three-page promise, are asserted. The selected-arrangement download is exactly one page. All content has design-proposal status and an explicit appearance qualification. Synthetic branding and catalogue records are labelled as tests.

The local macOS CoreGraphics/PDFKit helper [render-pdfs.swift](render-pdfs.swift) renders PDF pages at 144 dpi and extracts text. It is evidence tooling, not application code or a new runtime dependency. Contact sheets were captured from those PDF renders for comparison; the full-resolution page images were used to inspect text, dimensions and footer placement.

## Reproduction

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/existing/@playwright/test node scripts/check-customer-drawings.mjs
node scripts/generate-customer-fixtures.mjs
```

The browser command requires installed Chrome and a Playwright module. It writes current after evidence; do not set `DRAFTELM_CUSTOMER_BEFORE=1` after implementation and overwrite the retained 9A-before baseline. Normal generation never updates the golden. `CUSTOMER_WRITE_FIXTURES=1` is an explicit fixture-authoring opt-in, used only to establish this new Customer recipe; do not use it to hide a regression or change any Manufacturing baseline.

On macOS the render helper can be compiled outside the repository, then invoked with an input PDF and output directory:

```sh
swiftc -module-cache-path /private/tmp/draftelm-customer-swift-cache \
  Docs/ux-5ux9b/validation/render-pdfs.swift -o /private/tmp/draftelm-render-customer
/private/tmp/draftelm-render-customer \
  Docs/ux-5ux9b/generated/reference-a3/customer.pdf /private/tmp/customer-pdf-pages
```

No copyrighted standards artifacts or competitor assets were used. Licensed standards verification and physical print/customer/manufacturer review remain separate from these automated and visual checks.
