# Phase 5D.5B — Deterministic manufacturing dimension engine

30 November 2026. Isolated pure calculation and eligibility assessment; no production workflow activation, manufacturing release, nesting, commit or push. [Validation receipt](5d5b-validation.json) records fresh checks separately from inherited evidence. The starting working tree contained uncommitted 10B and 5D.5A work plus `Deliverables/`; all are preserved.

## Product-owner decision and supported scope

The product owner explicitly selected **Option B: finished component geometry** in the Phase 5D.5B request. For **rectangular pre-faced MFC under `rectangular-prefaced-mfc-1`**, captured authoritative design U/V/T is the required finished component envelope. Edge and preparation changes calculate backwards without changing numerical solids, contacts, gaps, clearances or furniture size.

This convention requires an explicit `supportedConstruction` requirement with construction/material family, geometry, convention provenance/revision, source XYZ spans and thickness axis. The solver checks those spans against the signed local frame. Merely being a rectangular panel, having a name containing MFC, or opening a legacy file does not opt a component into this convention. Existing projects have no such process/convention adapter and remain production-ineligible. No source-default material is relabelled MFC and no saved geometry is changed on load.

Supported effects are conventional applied edge-banding or deliberate untreated edges, independent effective outside build-up and independent nonnegative preparation removal at all four physical edges, and explicitly unchanged pre-faced surfaces/thickness. Each applicable rule supplies its own finite parameter domain. There are no assumed real process bounds or production allowances. The fixture domain 0–1000 mm is artificial test data, not a recommended process range.

## Source and consumer audit

| Authority / dependency | Actual source and existing contract |
| --- | --- |
| Numerical geometry, joints, contact/gaps | `src/furniture/engine.ts::generateFurniture`, `layout.ts`, source specification and geometry validation; `PanelComponent` dimensions/position/thicknessAxis/thickness, stable ID/assembly and quantity |
| Exact applied source | `src/manufacturing/source.ts::panelSourceSnapshot`, `manufacturingSourceSnapshot`; `properties.ts::createPanelManufacturingDocument`; `validation.ts::validatePanelManufacturingDocument`; engineering revision plus applied occurrence/geometry/orientation snapshots |
| Physical U/V/T, edges/faces | `src/manufacturing/topology.ts::createPanelTopology`, signed `PanelOrientation`, exact encoded `panelEdgeId`/`panelFaceId`; `panelView.ts` changes screen presentation only |
| Applied material, edge, face, grain | `src/manufacturing/types.ts::PanelManufacturingProperties`; captured catalogue references on material/treatments; independent grain/sense, stock direction, face requirements, matching and other requirements |
| Pins and supplied verification | `src/manufacturing/catalogue.ts::catalogueReferenceIssues`, `catalogueSnapshotFingerprint`; `canonical.ts` fingerprints consistency rather than authenticity; catalogue owner names are not company authority |
| Apply, drafts and invalidation | `editing.ts`, `proposals.ts`, `workflow.ts`; current editor commands and review/consent remain sole live mutation path |
| Existing variants | `src/manufacturing/variants.ts::resolvePanelManufacturing`; finished requirement partition and nominal stock groups retain existing IDs, quantities and unknown/provisional isolation |
| 5A process/preflight seam | `src/manufacturing/dimensions/contracts.ts`, `validation.ts::validateDimensionContract`; reused, with optional typed 5B family extensions for backwards compatibility. Old 5A inputs cannot calculate through 5B without explicit construction/rule evidence |
| New isolated calculation | `src/manufacturing/dimensions/engine.ts::calculateManufacturingDimensions`; no public manufacturing-barrel or application import |
| Schedule | `src/manufacturing/schedule.ts::createManufacturingSchedule`, `schedulePresentation.ts`; existing ten fields and finished Not specified are untouched |
| Drawing nominal dimensions | `src/drawings/planning/componentDimensions.ts` resolves three source-axis extents per occurrence; largest-first display axes remain `nominal-rectangular-blank`, tolerance unspecified and manufacturing datum unassessed |
| Drawing outputs | `src/drawings/generate.ts`, `manufacturing.ts`, `manufacturingAnnotations.ts`, `manufacturingOutput.ts`, Customer engine, common vector/SVG/PDF paths remain untouched |
| Project persistence | `src/project/projectFile.ts`; strict schema-v1 does not gain construction/profile/override/result fields |

The reference includes 29 physical panels, 87 nominal measurements and 26 required core functional relationships. Default physical maps remain: front/back/internal front/rear U=X,V=Y,T=Z; sides U=Y,V=Z,T=X; top/base/bottom U=X,V=Z,T=Y. Drawer side U124,V400 is deliberately smaller along U. Signed permutations, including reversed normal, retain physical identities. A/B view flips, quarter-turn display and session XYZ movement do not edit manufacturing axes or grain.

## Sequence, equations and contributions

The only accepted profile sequence is explicit:

```text
initial-cutting-blank → substrate-preparation → prepared-substrate
                     → applied-edging → required-finished
```

Preparation rules are `pre-milling`, initial→prepared, `material-removal-allowance`, one `preparation-removal-mm` parameter per physical edge. Edge application is prepared→finished, `outside-effective-build-up`, one `effective-build-up-mm` per edge. Two explicitly zero face rules attest unchanged pre-faced surfaces; they are not a finishing capability. Every edge rule binds the exact selected edge product or explicit untreated state. Nominal product thickness and strip width cannot supply an effective parameter.

```text
prepared U = finished U − build(E1) − build(E2)
prepared V = finished V − build(E3) − build(E4)
initial cutting U = prepared U + removal(E1) + removal(E2)
initial cutting V = prepared V + removal(E3) + removal(E4)
initial T = prepared T = finished T = explicit compatible raw board thickness
```

E1=`u-min`, E2=`u-max`, E3=`v-min`, E4=`v-max`. An edge affects the span normal to its run, irrespective of global size order. A negative signed U moves its minimum edge to the opposite global side without renaming E1. Grain longitudinal/transverse means U/V independently of spans; transverse grain may be perpendicular to the smaller U.

Results include nominal, required finished, prepared substrate and initial cutting stages; raw/finished thickness; per-edge resolved build-up/removal and affected axis; per-axis totals; versioned rule/source contributions; profile identity/version, explicit sequence, binding/input fingerprint, calculation status, diagnostics, approval and eligibility state, compatibility signature and unreleased status. Contribution deltas describe **forward transitions**: preparation delta is −removal, application delta is +build-up. Inverse stage calculation uses the equations above. All contribution entries carry from/to, edge/axis, effect key, rule pin and provenance for later concise Basic and detailed Advanced explanations.

Semantic effect keys (`preparation:u-min`, `build-up:u-min`, etc.) prevent duplicate physical effects even under different IDs. All preparation precedes edge application. Overrides replace one exact pinned base rule, never add a second allowance. Base profile and effective replacement pins are checked separately. Duplicate/conflicting overrides, unexpected parameters, unsupported transitions and sheet trim/kerf operations cannot produce calculated cuts.

## Independent illustrative fixtures

All figures are invented arithmetic examples, never company authorisations or manufacturer properties. Every thickness below is 18 mm.

| Fixture | Finished U×V | Build E1/E2/E3/E4 | Removal E1/E2/E3/E4 | Prepared U×V | Initial cutting U×V |
| --- | --- | --- | --- | --- | --- |
| A | 896×200 | 2 / 2 / 2 / 2 | 0.5 / 0.5 / 0.5 / 0.5 | 892×196 | 893×197 |
| B | 600×400 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 600×400 | 600×400 |
| C | 600×400 | 2 / 0 / 0 / 0 | 0.5 / 0 / 0 / 0 | 598×400 | 598.5×400 |
| D | 600×400 | 2 / 1 / 0.8 / 0 | 0.5 / 0.25 / 0.2 / 0 | 597×399.2 | 597.75×399.4 |

Fixtures and independent expected results live in `tests/manufacturingDimensionEngineFixtures.ts`; behavioral cases in `tests/manufacturingDimensionEngine.test.ts`. Original 5A tests/fixtures are retained, including their explicitly test-only alternate substrate convention. That historical helper is not used by the 5B solver and does not extend its supported production family.

## Precision, validation and partial knowledge

Millimetres; binary64 arithmetic; no intermediate, integer or machine-increment rounding. Display decimal places remain a separate bounded presentation policy and do not change stages. Forward reconstruction checks both blank−removal=prepared and prepared+build=finished using a documented computational bound: `16 * Number.EPSILON * max(abs(a), abs(b))`. This is an arithmetic consistency check, not a manufactured tolerance. No physical tolerance is invented. Overflow and loss of a small prepared dimension under cancellation are rejected.

Required physical dimensions must be finite and strictly positive. Allowances must be finite, nonnegative and inside explicit applicable rule domains. Rules/profile definitions are canonically fingerprinted, versions positive and exact expected pins checked; availability of a newer catalogue version never selects it. Source XYZ→local mapping, exact occurrence/face/edge identities, material/stock identity, board specification/raw thickness/finished thickness/geometry compatibility, operation applicability, face pins, rule parameters and source references are validated. Invalid numbers do not crash the solver or yield cutting stages. This API accepts typed captured domain inputs, not arbitrary JSON; schema decoding remains a 5C responsibility.

`Requirement<T>` distinguishes unknown from deliberate zero. Unspecified edge treatment is not untreated. Unknown preparation can retain an established finished and prepared stage while withholding a cutting blank. Missing profile can retain only an independently established finished envelope. Unknown grain/face layout constraints can retain arithmetic while withholding a compatibility signature and stock admission. An unknown face thickness effect blocks the sequence. Partially resolved results never invent zero effects or numerical stage values.

## Approval, versions and deterministic invalidation

5A `RuleSource` and `RuleApproval` remain the provenance/assertion contracts. Canonical fingerprints bind definitions; they are not evidence authenticity. Product provenance, company-process settings, project overrides and illustrative inputs stay distinct. A source string, nonempty evidence list or `status: authorised` assertion cannot establish trusted current authority, scope, applicability or revocation.

The engine therefore emits `illustrative` or `calculated-unverified` arithmetic, never `source-verified`. Approval stays unverified, cutting eligibility blocked, `manufacturingReady=false`, `projectRelease=not-released`. There is no release path. All existing default projects remain ineligible. No active company administration UI or fabricated real approval is created.

Input fingerprints bind calculator policy, full captured applied binding, geometry/frame/material/edge/face/grain, precision, construction, process/rule definitions/pins, sources, approval assertions and overrides. Changed material/product, parameter, source geometry/applied revision, profile/rule pin or approval assertion yields a different fingerprint. Canonical definition mismatch, expected-pin mismatch or current-binding mismatch blocks cuts. An approval resolver will eventually have to add authenticated authority/evidence epochs and revocation checks; this implementation does not claim to detect an external revocation service that does not exist.

## Legacy cutSize audit and boundary

`BOMLine.cutSize` is now explicitly documented in source as **legacy nominal size-sorted construction spans**, with the BOM generator comment corrected. No rename, value change or grouping change occurs. The solver derives only from explicit U/V/T and applicable rules; the eligibility API has no legacy size argument.

All production source references found by `rg -n cutSize src` were audited:

| Consumer | Present use / 5C requirement |
| --- | --- |
| `src/furniture/bom.ts`, `types.ts` | Generates/contracts nominal size-sorted groups; preserve compatibility, introduce separately named stage fields later |
| `src/components/furniture/FurnitureBOM.tsx`, `UnifiedInspectionDock.tsx` | Existing nominal size text; migrate misleading cut/blank wording deliberately in 5C |
| `src/manufacturing/source.ts` | Existing nominal source fingerprint/reconciliation; do not replace source authority with derived cuts |
| `src/manufacturing/schedule.ts`, `schedulePresentation.ts` | Existing nominal ten-field/role summaries; add clearly separated finished/prepared/cutting and eligibility later |
| `src/drawings/types.ts`, `reconcile.ts` | Existing cutting-list-shaped nominal rows and exact geometry/BOM validation; retain fixture compatibility here |
| `src/drawings/assemblyAnnotations.ts`, `layout.ts` | Nominal scoped parts and row formatting; keep accepted drawing values/meaning unchanged until explicit 5C integration |

Tests reference the property to protect compatibility; none turns it into production authority. No direct `cutSize` use exists in scripts. Indirect drawing/BOM/schedule consumers inherit the same nominal boundary. Customer-facing legacy labels such as Cut size, cutting list and blank require a controlled 5C terminology/field migration, preserving nominal measurement IDs and golden fixtures until explicitly reviewed. Do not build a nester adapter from that property.

## Future manufacturing compatibility and nesting

`dimension-compatibility-1` is a deterministic calculation-specific signature, separate from current live variant/BOM IDs. It includes exact material/version, local U/V/T and all stages, edge products/build-ups/removals, profile/effective rules/override pins, face constraints, grain/sense and allowed rotations. Occurrence/BOM identity is excluded from compatibility but remains in result binding. Identical cuts under different processes can produce different signatures; matching dimensions alone is insufficient. Conservative extra distinctions are allowed; no cross-process equivalence is asserted. Tests show distinct occurrences sharing compatible meaning and identical cuts retaining different process signatures. Current grouping remains untouched.

`src/manufacturing/dimensions/eligibility.ts::assessNestingEligibility` recomputes from **current** captured inputs/binding, compares the entire result and checks nominal/unresolved/illustrative status, exact stock identity/version/provenance, material, thickness and local grain, and unresolved compatibility constraints. It rejects altered/cached eligibility flags, stale revisions/rules/parameters/approval assertions and illustrative fixtures. It deliberately returns only an unresolved `TrustedNestingComponent` requirement: no trusted approval resolver exists to mint production components. The reserved trusted contract contains exact occurrence/quantity, compatibility signature, initial cut U/V/T, material/stock, frame/grain/rotation/face constraints, rule/profile pins, source binding and eligibility proof. Future batch admission must reconcile every occurrence once and every quantity before solve/export.

This is a fail-closed adapter contract, not a stock inventory resolver or nesting implementation. Machine/job kerf, sheet perimeter trims, available sheet sizes, cut sequencing, optimisation and utilisation remain separate future work. No sheet utilisation is calculated.

## Persistence and Phase 5D.5C handoff

No schema-v1 change, persistent company profile, stored override or derived authoritative field is introduced. Recompute from validated applied inputs. Before integration, 5C needs:

1. A deliberate schema/version/migration design for captured family convention, profile/rule pins, applicable raw/finished requirements and overrides; old projects remain unresolved rather than receiving defaults.
2. Actual product/process evidence and reviewed explicit per-edge values/domains; trusted authority, approval scope/currentness and revocation resolution before source-verified or eligible labels.
3. A current-input adapter from exact applied properties/source topology through existing draft/review/Apply, plus stale-cache invalidation on every relevant input/evidence change. No silent latest-version substitution.
4. Reviewed stage labels/fields in inspector, nominal BOM, schedule, drawing supplements and exports; correct legacy cut/blank wording without silently relabelling nominal geometry or rewriting accepted fixtures.
5. Derived dimension/blank variant partitions and stable compatibility migration; preserve physical identities, active quantities/grouping and separate finished requirements.
6. Stock/rotation/face/grain reconciliation and exact occurrence/quantity batch admission before a future 5N.1 layout solver. Release remains a separate unauthorised phase.

Painted MDF, veneer, applied face laminate, thickness changes, solid timber machining, curves, nonrectangular blanks, lipping and other machining sequences remain unsupported. Production process verification, manufacturer/print/physical-device validation and licensed drawing standards work are separate from the arithmetic regression evidence here.

## Verification

Fresh starting automated baseline: **1,282 passed**, zero failures/skips. **94** added isolated engine cases pass, including A–D, asymmetric/unknown/zero preparation, physical mapping across reference panel roles, signed frames, unsupported operations, exact pin/domain checks, forward reconstruction, stale invalidation, overrides, compatibility and illustrative rejection. Final full-suite/build/browser results are recorded in the [machine receipt](5d5b-validation.json) and the final verification section below. Large logs, compilation and browser captures remain outside Git at `/private/tmp/draftelm-5d5b/`; no historical evidence or accepted golden fixture is removed or rewritten.

Reproduction with the existing installed dependencies:

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build -- --webpack
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-5d5b/compiled
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5b/compiled DRAFTELM_DRAG_SCOPE=drag DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5b/browser-pointer node scripts/check-draggable-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5b/compiled DRAFTELM_MANUAL_SCOPE=all DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5b/browser-numeric node scripts/check-manual-inspection.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_EVIDENCE_ROOT=/private/tmp/draftelm-5d5b/preserved node scripts/check-manufacturing-corrections.mjs
```

Run Chrome against the completed build. The local installation requires sandbox launch escalation, uses synthetic profiles and routes the completed static production build through Playwright; no live account or external app is involved. The Playwright path is environment-specific, not a new project dependency.

## Final verification receipt

[Machine-readable receipt](5d5b-validation.json). **1,376 automated tests passed** (fresh 1,282 baseline + 94 new), zero failures/cancellations/skips. Standalone TypeScript, ESLint with zero warnings and production Webpack pass. All fresh browser scopes use build `huYA4Zh0_gOe5Dx6HVDja`, Chrome `158.0.8127.37`.

| Fresh production Chrome scope | Passing groups | Captures |
| --- | ---: | ---: |
| Actual draggable XYZ, cancellation/camera/lifecycle/source isolation | 20 | 28 |
| Numeric inspection, four viewports, Save/Open and full output isolation | 13 | 32 |
| Inspector/material/edging/Apply/drafts/pins/BOM/schedule and accepted drawings | 35 | 125 |
| **Total** | **68** | **185** |

Every report has zero page, console and network errors; every capture has one active WebGL context. Viewports include 1590, 1440, 1024 and 390 px. Mobile evidence is emulation and numeric controls, not physical touch validation.

All 16 Custom / 12 Workshop / 17 Detailed Manufacturing SVGs and decoded PDF streams, plus Customer SVG/PDF content, match both before/after numeric movement **and the inherited 5D.5A production snapshot exactly**. The final Manufacturing browser check also independently matches all sixteen actual Custom SVG line/text sets to the same-capture vector PDF, with physical page sizes and no raster images. Accepted automated golden fixtures remain byte-identical; none was regenerated.

An independent comparison of inherited 5A and current compiled domains confirms exact source geometry, applied properties, signed topology, active variants, BOM, revisions, all 87 nominal measurements and 26 required core relationships (46 requests / 43 distinct functional dimensions). There remain 29 physical panels and `manufacturingReady=false`. The original feature ledgers, source/pin/draft/Apply/persistence/inspection behavior and unverified hardware purchasing exclusions are preserved.

Of **2,739 frozen inherited files**, **2,731 retain exact starting bytes**; eight intentionally change (five requested shared documents, the existing 5A contract, and comments only in furniture BOM/types). None is missing. All inherited application/build inputs and historical/accepted fixtures/evidence retain their bytes. New engine, eligibility contract, essential fixtures/tests and concise documentation/receipt are isolated additions. No dependency, application, drawing-engine or project-parser changes occurred. No commit or push occurred.

These checks verify deterministic illustrative arithmetic and software preservation. They do not verify actual manufacturing settings, authenticate company process approvals, authorise production blanks or release a project. The next work is the explicit 5D.5C handoff above.
