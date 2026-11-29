# 5UX.9A validation

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build -- --webpack
DRAFTELM_AUDIENCE_BEFORE=1 DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-5ux5b-tools/node_modules/@playwright/test node scripts/check-drawing-audiences.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-5ux5b-tools/node_modules/@playwright/test node scripts/check-drawing-audiences.mjs
```

The before command must use the original pre-change production artifacts, captured before rebuilding. Do not run it over new outputs and relabel them as baseline evidence. The after command compares every Custom SVG string and all decoded reference PDF streams against that baseline. Existing fixtures and historical C3 evidence remain unchanged. Run standalone TypeScript after the build completes because both use generated `.next/types`.

- Fresh baseline: **1,099 automated tests passed**. Final source: **1,109 passed, zero failures** (ten new source/version/pin/package/v1 cases).
- TypeScript, lint and Webpack production build passed; build `jhEYk3WmGDZJVa7lD22Mf`.
- Production Chrome 158.0.8127.37: **27 check groups passed**, 28 before / 98 after captures, zero page/hydration/console/network errors. Four target sizes and Original workspace verified.
- All **16 Custom SVG strings and decoded PDF vector/text outputs unchanged**, plus Workshop 11 and Detailed Engineering 15 PDF streams. Also match the retained C3 originals; no snapshots updated.
- Reference **29 physical panels / 87 nominal measurements / 26 functional relationships**, exact BOM/variants, face/edge/grain mapping, pins, reviewed Apply, schema v1, `manufacturingReady=false`, zero approved unverified-hardware purchasing and one active WebGL context retained.
- All **116 features accounted for**; 27 audience-context access paths recorded. **32 existing command/state definitions** and the original document export guard are unchanged.
- Integrity: 1448 initial files, 1441 unchanged, seven intentional existing-file edits, no missing files. All 81 existing domain/drawing/project files, 37 existing test files and 14 model/drawing viewer files unchanged. No final build-input drift.


| Requested scenario | Evidence scope |
| --- | --- |
| A Audience navigation | Four widths, correct tab/panel references, arrow-key navigation, readable measured contrast, honest Customer state |
| B Manufacturing recipes | Actual Custom 16, Workshop 11 and Detailed Engineering 15; original and professional workspace preservation |
| C Sixteen outputs | Exact SVG strings and decoded PDF vector/text streams; both named package PDF streams unchanged |
| D Exact panel drawing | Actual physical occurrence, original individual/grouped mapping, forced Manufacturing audience; missing sheet stays unavailable |
| E Return context | Manufacturing/Advanced/drawing return plus original C3 scope/draft/consent scenarios |
| F Zoom/pan | 25–400%, fit page/width, pointer and keyboard pan; exact SVG/selected sheet/view retained across audiences |
| G Linked model/tools | Existing expanded linked model, unchanged Canvas dimensions/camera, non-modal tools; one active renderer; main model motion regression |
| H Source validity | Changed geometry with saved applied bindings withholds Manufacturing preview/export and Customer current-source claim |
| I Pending isolation | Pending Material text absent from Customer source and Manufacturing SVG; navigation leaves applied data untouched |
| J Save/Open | Actual schema-v1 downloads/import; identical drawing settings/applied records/pins/recovery; no audience key; initial audience Manufacturing |
| K Engineering safeguards | Full automated suite, 29/87/26 reference semantics, catalogue pins/physical mappings, false readiness and hardware purchasing exclusions |
| L Responsive/keyboard | Four target sizes, no unified document overflow, labelled audience controls, focus/return, existing inspector keyboard coverage |
| M Existing feature access | 116-entry source/path ledger, unchanged engines/commands and reused inspector/inspection/product/scope regression. Optional metadata not all individually reauthored |

Additional asynchronous test holds the real lazy PDF chunk, switches Manufacturing → Customer → Manufacturing, then resumes export. The old intent must produce zero downloads and an explicit cancellation message. This is separate from the original unchanged document/source cancellation guard.

Receipts:

- [Baseline tests](baseline-tests.log), [ten contract tests](contract-tests.log), [full tests](tests.log), [TypeScript](typescript.log), [lint](lint.log), [Webpack build](build.log).
- [Before Chrome report](../before/verification.json), [before log](before-browser.log), [after Chrome report](../after/verification.json), [after log](browser.log).
- [Initial Git status](initial-git-status.txt), [final status](final-git-status.txt), [initial hashes](initial-file-hashes.json), [final application inputs](build-input-hashes.json).
- [Repository integrity](repository-integrity.json), [source authority audit](source-authority.json), [combined verification](verification.json), [documentation integrity](documentation-integrity.json).

Initial attempts are retained under `initial-attempts/`: locators were corrected to the actual shortcut location, mounted mobile selector and descriptive Original workspace tab name. A full bounding-box assertion in the compact linked pane exposed its existing horizontal focus-scroll/clipping behaviour; comprehensive Model Tools checks use the existing expanded viewer and keep the dimensions/camera assertions. These attempts are not counted as final passing evidence. Chrome launch permission was granted by automatic review; no user data was sent or deployed.

The full error audit also caught a genuine new hydration mismatch: the hidden Customer source detail initially rendered a session-generated project ID on server and browser. The fix renders exact references only on explicit expansion, preserving the existing root ID owner. Final checks reject hydration errors on each initial load and exercise copying the real browser project ID. Errors are not filtered or suppressed.
