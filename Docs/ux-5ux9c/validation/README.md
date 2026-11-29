# Phase 5UX.9C validation evidence

29 November 2026. These receipts distinguish the actual inherited baseline, reviewed presentation changes, implementation checks and remaining engineering/standards limitations. [Report](../../5ux9c-manufacturing-drawing-presentation.md) · [PDF/screenshot gallery](../index.html).

| Check | Actual final result | Receipt |
| --- | --- | --- |
| Fresh inherited baseline | 1,135 tests passed | `baseline-tests.log` |
| Full automated suite | **1,167 passed; 0 failed/skipped** (+32 cases) | `tests.log` |
| TypeScript | Passed, `tsc --noEmit` | `typescript.log` |
| Lint | Passed; final audit-script changes additionally checked | `lint.log`, `audit-script-lint.log` |
| Webpack production build | Passed; build **`4LhRKjBDDpnHMzM-zwwW3`** | `build.log`, `build-input-hashes.json` |
| Full final-build Chrome | **34 groups passed; 123 screenshots**; zero page/console/network errors | `../after/verification.json`, `browser.log` |
| Focused final-build Chrome | **6 groups passed; 26 screenshots**; zero page/console/network errors | `../final-focused/verification.json`, `final-focused-browser.log` |
| Actual SVG/PDF parity | All sixteen same-capture SVG line/text sets match actual vector PDF pages; A3 media boxes; zero raster image objects | `../final-focused/vector-parity.json` |
| Reviewed controlled API fixtures | Eight cases passed with fixture writing disabled; exact original engineering invariants retained | `final-fixture-verification.log`, `output-comparison.json` |
| Repository/build protection | 1918 inherited files accounted for; 1893 unchanged, 25 intentional edits, none missing; 188 build inputs, zero drift; original 116 feature IDs/names retained | `repository-integrity.json` |
| Package PDFs | Actual final Workshop 11 / Detailed 15 / Custom 16; unchanged original membership assertions | `output-comparison.json` |
| PDF visual inspection | All sixteen actual final Chrome PDF pages plus six representative non-default contact sets reviewed | `../after/audit.md`, `../index.html` |
| Whitespace / gallery integrity | `git diff --check` passed; 148 local gallery artifact links resolve | `diff-check.log`; gallery checked from local filesystem |


## What was compared

The sixteen original production SVG strings and decoded PDF content streams remain in `before/`, together with actual Custom/Workshop/Detailed PDFs and four-size before screenshots. They match the historical 9B SVG set. PDF creation metadata is not compared as stable bytes. All sixteen original and revised reference PDF pages were rasterised at 144 dpi with CoreGraphics and inspected. Contact sheets use those actual page rasters, not reconstructed diagrams.

`output-comparison.json` records all sixteen intentional changed entity hashes and per-view scale/frame changes, exact engineering source/applied/measurement/request/BOM/revision invariant comparisons for eight cases, real PDF page counts/sizes, conservative print findings and retained composition diagnostics. `repository-integrity.json` accounts for every initially hashed file and explicitly protected source families. Original Customer and purpose-package goldens remain unchanged.

`final-fixture-verification.log` comes from normal generation with fixture writing disabled: all eight source/paper cases must match their separately reviewed presentation hashes and original engineering invariant records. The default is never to regenerate a golden to make a test pass. `MANUFACTURING_WRITE_FIXTURES=1` is an explicit authoring opt-in and still requires prior inspection/review. No original golden is overwritten by that flag.

The complete 116-entry ledger combines unchanged owner/source accounting with representative production workflows. It does not claim that every optional advanced input was reauthored individually. Existing full tests retain geometry, occurrence, nominal/functional relationships, physical mapping, pins, reviewed Apply, drafts/recovery, Undo/Restore, schema-v1 compatibility, readiness false and hardware purchase exclusion.

## PDF and browser inspection scope

Reference Custom has sixteen actual rendered pages. Representative three-/five-drawer, inset/back-clearance and A4/A2/A1 projects have extracted inspection pages from their actual complete PDFs. Each `pdf-render/source-pages.json` maps the extracted pages to original page numbers and original total, avoiding a false claim that an extracted inspection PDF is the full package. Their SVGs/full PDFs/manifests are retained. Source counts vary by case; 29/87/26 is the reference contract.

Chrome uses the completed Webpack HTML/JS/CSS/font artifacts through local routing, not a development server or hosting deployment. It checks actual client interactions/downloads at 1590x990, 1440x900, 1024x768 and 390x844. Existing 9B Customer/inspector/source/persistence tests are reused. The 9C copy waits for the retained Canvas to match its actual host before measuring tool-size invariance. Compact refers to pane width; no invented fixed Canvas height is an acceptance condition. Earlier incorrect/fixed-delay harness attempts and initial scale-expectation failures are retained under `initial-attempts/`; they are not final results.

Additional Manufacturing scenarios inspect real first-/third-angle positions and labels, all sixteen sheet selections, title status, actual PDF download/page count, 25–400% zoom, page/width fits, pointer/keyboard pan, SVG invariance and one active WebGL context. Browser evidence verifies software behaviour, not a physical printer, real touch device, assistive technology, manufacturer approval or standards conformity.

## Reproduction

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-manufacturing-presentation.mjs
node scripts/generate-manufacturing-presentation.mjs
node scripts/audit-manufacturing-presentation.mjs
```

Do not run `MANUFACTURING_STAGE=before` or `DRAFTELM_MANUFACTURING_BEFORE=1` against the revised implementation and overwrite retained baseline evidence. The initial supported inset case was captured from an isolated copy of the initial drawing source after correcting an ignored test-harness construction field; the application working tree was never rolled back.

On macOS compile the retained original renderer outside the repository:

```sh
swiftc -module-cache-path /private/tmp/draftelm-9c-swift-cache \
  Docs/ux-5ux9c/validation/render-pdfs.swift -o /private/tmp/draftelm-render-customer
/private/tmp/draftelm-render-customer \
  Docs/ux-5ux9c/final-focused/reference-browser-first-angle.pdf \
  Docs/ux-5ux9c/after/pdf-render
DRAFTELM_PDF_RENDERER=/private/tmp/draftelm-render-customer node scripts/render-manufacturing-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/capture-manufacturing-gallery.mjs
```

Playwright/Chrome are external inspection tools; no runtime dependency or lockfile change is required. This session recovered the pre-existing Playwright version from local npm-cache tarballs after an offline lookup failed. The browser requires execution outside the filesystem sandbox. No standards PDF or protected illustration/text was used as a fixture or committed asset. Licensed standards review, resolved cutting/finished/tolerance engineering and physical print/owner acceptance remain outstanding.


The authoritative revised reference gallery uses the **actual final Chrome exports** and captured SVGs under `final-focused/`. The eight controlled Node API cases remain separately identified under `after/generated/`: their input omits the session face-view override, whereas the actual browser reference includes Face A / 0 degrees. Balloon positions also differed between the two generation contexts. Cross-context byte identity is therefore not an acceptance claim. Each actual browser SVG is checked against its own captured PDF; Node fixtures retain their own deterministic source/input/output checks. The failed cross-context comparison is preserved as an initial harness attempt, rather than being presented as a successful parity result.
