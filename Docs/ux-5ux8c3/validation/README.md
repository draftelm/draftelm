# 5UX.8C.3 validation

Commands run from the repository root:

```sh
npx tsc --noEmit
npm run lint
npm test
npm run build -- --webpack
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-5ux5b-tools/node_modules/@playwright/test node scripts/check-advanced-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-5ux5b-tools/node_modules/@playwright/test node scripts/measure-advanced-inspection.mjs
```

Playwright is an existing external temporary tool installation; no application dependency or package lock was changed. Browser launching required sandbox escalation, which was approved automatically. Production assets are routed from `.next` in Chrome; no development server or remote deployment is represented as production verification.

- TypeScript, lint and Webpack production build: passed; final build `YGxEcRJEOe2_0JM7WUtMJ`.
- Full automated tests: **1,099 passed, zero failures**, against the final source.
- Production Chrome 158.0.8127.37: **25 recorded check groups**, 119 final after captures, zero page/console/network errors. Four sizes: 1590×990, 1440×900, 1024×768, 390×844; 52 original before captures.
- Exact original output parity: **16 Custom SVG strings and decoded PDF streams**, plus Workshop 11 and Detailed Engineering 15 PDF streams unchanged.
- Coverage: 116 original entries accounted for; inherited C2 37-family contract retained; 34 current access families mapped and 26 Advanced/inspection audit groups.
- Source authority: 19 original command functions and four additional authority definitions unchanged; one active WebGL context in every recorded capture. No engineering/schema/drawing engine changes.


| User scenarios | Verification |
| --- | --- |
| A/B contextual Advanced Material and Edging | Four viewport captures; related controls visible, unrelated groups hidden; complete original source/control audit |
| C/D category/full Advanced draft retention | Material codes, Grain direction/sense and library name remain through focused/full/Basic transitions; all-fields review explicit |
| E unfinished catalogue forms | New immutable-definition name retained; prior provisional product fields survive categories and original/professional workspace switches |
| F individual edge review | Actual field-specific edge-only Apply; other occurrences, Material/Finish drafts and applied data remain unchanged |
| G compatible bulk scope | Actual reviewed four-front Grain proposal; exact scope shown and explicit confirmation required |
| H exceptions / blocked proposals | Existing Face A exception retained; incompatible recovered broader scope visibly blocked until explicit narrowing; no automatic scope merge |
| I exact BOM occurrence | All 29 rows, exact IDs, real model raycast ↔ BOM selection; immutable variant/quantity domain regressions |
| J model to schedule | Existing selection/reveal/filter logic; 290 applied reference cells, plus ten-field applied detail projection |
| K issue corrective destination | Exact proof-checked occurrence and Grain focus; filtered back-panel actions; original physical face/edge adapter and generic limitations preserved |
| L drawing and return | Exact physical request from applied inspection returns to same detail; original editor/Advanced drawing return also exercised |
| M Save/Open | Actual schema-v1 download/import with applied pins and optional unrelated pending fields; consent not restored |
| N access coverage | 116-entry ledger, inherited 37-family contract, 26-family Advanced/inspection source audit and representative runtime tasks. Not every optional supplied override authored in Chrome |
| O engineering/drawing safeguards | Full 1,099-test suite; 29/87/26 reference semantics, source readiness and zero purchasing; sixteen exact SVG/PDF streams and 11/15 named package streams; one retained WebGL renderer |

Additional checks cover four viewport sizes, roving inspector tabs, native dialog Escape/focus return, meaningful accessible names, measured category foreground/background contrast, real control hit testing, no document overflow, non-modal Model Tools, camera/explosion/drawer state and retained Canvas identity. Mobile filters retain input through collapsing/reopening. These checks do not establish a complete accessibility certification.

Receipts:

- [Fresh baseline](baseline-tests.log), [final automated tests](tests.log), [TypeScript](typescript.log), [lint](lint.log), [Webpack build](build.log).
- [Final production Chrome report](../after/verification.json), [browser log](browser.log), [before report](../before/verification.json).
- [Before measured actions](../before/measurements.json), [after measured actions](../after/measurements.json), [isolated replay provenance](baseline-replay.json) and [replay build](baseline-replay-build.log).
- [Initial Git status](initial-git-status.txt), [final Git status](final-git-status.txt), [initial file hashes](initial-file-hashes.json), [repository integrity](repository-integrity.json), [final build inputs](build-input-hashes.json).
- [Unchanged command/authority definitions](source-authority.json), [combined verification](verification.json), [documentation integrity](documentation-integrity.json).

`initial-attempts/` retains diagnostic output from early harness locator mismatches and the passing full run before the final mobile-filter refinement. One locator expected “Back panel” while the actual readable part is “Inset square-cut back”; the exact physical ID and source filter were correct. Another assumed searching “front” returned four rows, but the existing box front/rear names also match, producing twelve. The corrected test searches “Separate drawer front” for the four actual front panels. The final suite uses the actual names and asserts canonical identity where appropriate. Earlier checks are not counted as final-build evidence.
