# Phase 5N.1A — Rectangular sheet optimisation engine

1 December 2026. Deterministic, **planning-only** rectangular guillotine evaluation. No production authorisation, CNC nesting, toolpaths, machine program, drawing redesign or full Sheet Nester workspace. `manufacturingReady=false`. [Machine-readable verification receipt](5n1a-validation.json).

## Baseline and authority

Actual starting HEAD: `e0cac24` (Exclude generated presentation deliverables from Git). The working tree was clean, superseding the brief's historical uncommitted-work report. Fresh baseline: **1,485 passing tests**, no failures/skips/cancellations. No reset, discard, commit or push. Existing drawing fixtures, geometry and UI implementations are preserved. Besides the new engine/tests/evidence/docs, three existing domain files change: `canonical.ts` adds allocation-safe exact finite-JSON equality; `dimensions/planning.ts` uses it to compare the complete current projection without building a potentially enormous escaped JSON string; `dimensions/applied.ts` releases each pre-partition calculation result as its final variant-bound result replaces it, reducing simultaneous temporary fingerprint generations. Both actual calculation passes, canonical pins, source checks and numerical results retain their previous semantics.

Read the 5D.5A/B/C.1/C.2 reports, validation receipt, rule contract/engineering decisions, nesting architecture, schedule, project format, preservation matrix and roadmap. The actual trace is:

`FurnitureResult` applied source/revision → exact panel topology and applied manufacturing properties → pinned effective process assignment → existing `captureProcessDimensionInput` / `calculateManufacturingDimensions` → `createAppliedManufacturingProjection` → existing `assemblePlanningCandidates` → new `createPlanningJob` → `solvePlanningJob` → independent validator.

The existing candidate assembly recomputes and compares the **current complete applied projection**, including engineering source, material, edge, face, grain and process/rule pins. No second dimension calculator, sorted nominal `cutSize`, finished-envelope substitution, substrate substitution or additional edge/preparation compensation enters the nester. Each occurrence supplies its calculated **initial cutting blank U/V/T** unchanged.

The default project still has 29 unresolved panels, no eligible numeric nesting demand and no sheet estimate. Missing applied manufacturing dimensions are blocked, never omitted or treated as zero. The illustrated configured reference deliberately supplies invented MFC process/material definitions for each source stock/thickness; its legacy engineering material IDs are identifiers, not claims that the default plywood source is supplied MFC. These fixtures never migrate the live project or supply production defaults.

## Demand, stock and planning reviews

Separate types in `src/manufacturing/nesting/contracts.ts` cover project demand, resolved candidate, blocked demand, job, result and the reserved existing trusted production item. Project demand has one exact occurrence identity and quantity one. Aggregate quantities without individual identities are rejected. Existing variant IDs, original source BOM binding, physical frame and complete pins survive placement. Compatible variants can share a sheet while remaining distinct.

Every result reconciles `total = included + blocked + explicitly excluded`, and `included = placed + unplaced`. Exclusions require an exact current identity and explicit reason. Blocked manufacturing/constraint demand is distinct from solver-unplaced demand. `partial-project` means some project demand was blocked or expressly excluded; a fully included project may still have unsatisfied solver demand. Partial metrics describe only the selected, placeable planning scope and used sheets, never a complete project material estimate.

Stock is explicitly supplied in millimetres: versioned stock identity/definition pin, exact catalogue product/version, stock reference, sheet U/V, raw thickness, grain axis/sense, Face A/B properties, finite nonnegative quantity **or** explicit unrestricted planning mode, source reference/revision and `unverified-planning-input` status. No supplier size, machine setup, price, purchased quantity or stock default is invented. One selected format per stock identity is supported; conflicting/duplicate formats are rejected. Material matching compares the entire catalogue pin/snapshot, not thickness, names, colour or rectangle sizes.

Groups retain exact material/version, thickness, selected stock identity, grain and face properties. Applied physical stock-orientation, independent grain matching, faces and other manufacturing requirements must be resolved. Additional unsupported operations block. Face requirements must be supported by the corresponding stock face, including exact good-face requirements. Unknowns never imply compatibility.

The inherited applied adapter deliberately leaves allowed rotation and active-face/reversal unresolved. An explicit **supplemental planning constraint review** binds occurrence, current applied source identity and exact candidate input fingerprint to stock selection, permitted 0/90 rotations, active face and source provenance. It can supply these missing layout choices; it cannot relax any known applied permission or change dimensions/material/process. The only supported active face is physical A up. Face B up, flipping and mirroring are blocked. Missing review stays blocked. This is session-local planning input, not an engineering Apply command or approval service.

## Grain, frames and coordinates

Stock-space origin is raw-sheet top-left, X along stock U to the right, Y along stock V downwards. This is independent of furniture world XYZ. Zero rotation maps physical U→+X, V→+Y; clockwise 90 maps U→+Y, V→−X, with the physical origin at the placed top-right corner. Width/height swap; required U/V/T never change.

Placement preserves the original signed world/physical frame and maps every physical E1–E4 identity to stock-space sides. Longitudinal grain means physical U and transverse means physical V regardless of which is longer. Grain axis and signed sense are projected and matched to explicit stock axis/sense. Directional stock requirements further restrict orientation. A directional candidate cannot use non-directional stock as evidence of a known axis. Positive transverse grain rotated clockwise becomes negative stock X and is rejected against positive-only stock grain. Matching/continuous registration groups are blocked; independent placements never silently break them.

## Machine settings and precision

Required settings are finite nonnegative saw kerf, left/right/top/bottom trim, recursive guillotine mode, reviewed-90 or zero-only rotation policy, deterministic strategy and explicit work/component/sheet/strategy budgets. Missing differs from deliberate zero. Stock quantity limits remain stock-level inputs, and the job has an additional global sheet work cap.

Each perimeter trim is the **total raw-sheet exclusion including any associated boundary-cut allowance**. Usable width = raw U − left − right; usable height = raw V − top − bottom. Trims are not emitted as internal cuts and boundary kerf is not deducted again. Nonpositive usable dimensions, negative/missing/nonfinite values and overflow reject settings.

Blank values retain the existing manufacturing solver's binary64 results without intermediate rounding or integer snapping. Layout coordinate addition/subtraction uses exact integer arithmetic over the shortest decimal representation of each supplied number, then returns a Number. This prevents cancellation in `2.3 − 1.1 − 0.1` from inventing an unusable trailing sliver or changing a blank. This is solely layout arithmetic, not a second dimension engine or a manufacturing tolerance. BigInt is native; no dependency was added.

Fit, rectangle partition, component/kerf coverage, boundaries and overlap use strict dimensional comparisons. No epsilon enlarges a stock region, reduces a blank or accepts an overlap. Area reconstruction uses `16 × Number.EPSILON × max(1, |a|, |b|) × terms`; conservation allows four such accumulation bounds. This is numerical consistency only. Areas remain unrounded binary64; displayed evidence uses limited decimals without modifying stored results.

## Algorithm, objective and work bounds

The original solver uses **deterministic best-fit guillotine free-leaf partitioning with an explicit binary split tree**. Up to eight strategies combine descending area, maximum span, physical U or physical V with vertical-first or horizontal-first isolation. Equal sort scores use exact occurrence IDs in ordinal order. Compatible orientation order is 0 then 90. Existing compatible sheets are examined before a new sheet. The smallest-area fitting free leaf wins; ties retain stable sheet/node/orientation traversal order.

For a placement at a free leaf's top-left, one or two full-parent cuts isolate the unchanged blank. Every cut traverses its current rectangular parent. The kerf consumes one full strip at that level. Children partition the remaining material; a remaining zero-width kerf-only strip has no second child. Exact-fit sides produce no cut or trailing kerf. A nonzero leftover smaller than kerf cannot be separated under these rules and the placement is rejected/reconsidered. No cut crosses a component in another leaf.

Only independently validated strategy results are compared, lexicographically: most included occurrences placed; fewest sheets; most placed blank area; least raw area minus blank area; fewest cuts; ordinal strategy name. This documents the finite-stock policy rather than silently privileging one size order. Waste is actual consumed-stock area, with trim, internal kerf and residuals reported separately. The chosen result is **best validated heuristic found**, never a proven global optimum. No prices or machine-time objectives are inferred.

Each orientation/free-leaf evaluation consumes one work unit across the entire strategy portfolio. Explicit positive integer hard caps are 10,000,000 work units, 2,000 components, 2,000 sheets and eight strategies. Lower supplied limits are respected; remaining included IDs receive limit diagnostics. Time is not a stopping condition, so identical inputs and budgets reproduce identical results. Source capture/revalidation and validation are outside placement work units; they remain bounded by input size but can dominate latency. The modules are pure serializable domain functions suitable for a future Web Worker. No live UI invokes a synchronous solve in this phase.

## Cut tree and independent validation

Each sheet stores exact usable root, flat uniquely identified nodes with parent IDs, full-parent cut axis/position/kerf and ordered child references, component leaves with exact identity, and explicitly unclassified residual leaves. Zero-area children are not represented. `cutOrder` retains each cut once with parents before children. This is a generic mathematical sequence, **not an executable saw program** or evidence of clamps, minimum strip widths, handling feasibility, cut-stage or beam-saw machine constraints.

`validator.ts` imports no packing/isolation algorithm. It independently checks source binding, job partitions, candidate equivalence, material/thickness/face/process pins, recalculated orientation and signed edge mapping, leaf dimensions, usable bounds, pairwise non-overlap, stock quantities and budgets. It traverses the complete cut graph iteratively; rejects cycles, duplicate/missing/orphan children, wrong parentage, invalid partitions, kerf, uncovered component leaves, unknown terminal types and invalid topological order; then independently reconstructs areas/counts/ratios. Malformed input yields failure diagnostics. Failed validation is never returned as usable planning output or SVG evidence.

Frozen detached jobs cache only their binding reference; mutable/deserialized jobs recompute. Compact per-candidate references avoid constructing a single giant job-binding string; all original strings and records remain available and full current-input equality never relies solely on these digests. Applied source objects are not frozen by the job. `solvePlanningJob` requires the current complete input capture and rebuilds/compares it before solving. `validateCurrentPlanningResult` repeats that check at use time; the structural-only validator does not pretend to know external live state. Source, candidate, catalogue/process versions, stock, review, settings, limits or solver changes invalidate results. Draft forms and viewer XYZ offsets are absent from the captured contract. Save/Open remains unchanged and recomputes manufacturing inputs; no layouts become authoritative furniture geometry or new project-file fields.

## Metrics, diagnostics and residuals

For every used sheet and the job: raw stock area, usable area, placed initial-blank area, perimeter exclusion area, actual internal-cut kerf area, residual terminal area, sheet count and placed/unplaced included counts. Raw utilisation = placed blank / raw used area; usable utilisation = placed blank / usable area. Zero used area produces zero ratios. Checked identities are `raw = trim + blank + kerf + residual` and `usable = blank + kerf + residual`. Kerf strips from nested cut regions do not overlap. Residuals retain exact sheet-space rectangles/tree references, with reuse **unassessed**. Offcut minimums, inventory and reuse are Phase 5N.2, not prerequisite values for this solver.

Structured diagnostic codes distinguish oversized blank, grain/rotation fit restriction, material/thickness mismatch, missing stock, finite stock exhaustion, unsupported faces/continuous matching/process, missing manufacturing dimensions, stale source, invalid settings, duplicate identity, work limit and heuristic failure. Each names the occurrence where applicable, actionable recomputation guidance and certainty: input blocked, proven for this selected stock, or heuristic failure. Finite stock exhaustion after greedy placement does not claim global impossibility. No automatic smaller blank is offered.

## Actual examples, benchmarks and verification

The final numerical receipt and performance/environment context are in [5n1a-validation.json](5n1a-validation.json). Exhaustive logs, generated layouts, browser captures and index remain outside Git under `/private/tmp/draftelm-5n1a/`. The concise SVGs under `Docs/5n1a/` contain raw/usable boundaries, exact labels/blanks, grain, kerf, residuals, tree and utilisation, prominently marked illustrative planning only.

| Illustrative case | Included / blocked | Placed / unplaced | Sheets | Raw utilisation |
| --- | ---: | ---: | ---: | ---: |
| Analytically exact 600×400 grid, stock 1203×803, 3 mm kerf | 4 / 0 | 4 / 0 | 1 | 99.377956% |
| Directional grain plus oversized blank, asymmetric trims, 3.25 mm kerf | 3 / 0 | 2 / 1 | 1 | 26.490018% |
| Explicitly configured 29-panel reference; three material/thickness groups | 29 / 0 | 29 / 0 | 3 | 44.088667% |
| Partial reference; only four decorative fronts configured | 4 / 25 | 4 / 0 | 1 | 17.36% |
| Default unresolved reference | 0 / 29 | 0 / 0 | 0 | No material estimate |

The grid has 966,009 mm² raw/usable area, 960,000 mm² blank area, 6,009 mm² internal kerf and zero residual. The grain case has 1,400,000 mm² raw, 1,342,600 mm² usable, 370,860.25 mm² blank, 57,400 mm² trim, 8,375.25 mm² internal kerf and 963,364.5 mm² residual. The oversized occurrence remains explicitly unplaced.

Final verification: **1,564 automated tests passed (79 additions)**, zero failures/skips/cancellations. Standalone TypeScript, lint with zero warnings and production Webpack passed; final build `pfjOfxt19d8J0FhPJG_E1`. The tests include all A–AH requirements, decimal cancellation, signed frame mapping, canonical-data equality, a non-overlapping non-guillotine pinwheel, deliberately invalid trees, overlap/kerf/coverage/order/area corruption, finite stock and the production trust boundary. Existing drawing golden files are unchanged. The allocation change also passes all 115 focused nesting/output tests, and all five illustrative result JSON files remain **byte-identical** before/after it, including complete source/process pins and cut trees.

Production Chrome **158.0.8127.89** passed **79 groups / 122 captures**: applied-output integration 17/27, process workflows 24/19, pointer inspection 25/44 and complete numeric inspection/output isolation 13/32. All report zero page/console/network errors and one active WebGL context per capture. Process/pointer used build `W0VP0DrpWchIOXTLZH_xy`; numeric and complete SVG/decoded-PDF isolation used `qm8eUUlx5vzcRTab-lhdg`; applied-output integration was rerun on the final build above after the allocation change. This receipt does not claim identical generated assets or a single shared build ID. Existing UI, geometry and drawing source files retain baseline bytes. An initial concurrent numeric run timed out during linked-model inspection; the complete isolated retry passed. Unsandboxed temporary Chrome profiles were needed because local sandbox launches abort.

The final numeric run compares **17 Custom / 13 Workshop / 18 Detailed** SVGs and decoded PDF page streams plus Customer SVG/PDF content before and after displacement, exactly. The inherited harness's textual pass label still mentions historical 16/12/17 counts; its actual snapshot loop and result data use current 17/13/18. Automated golden regressions separately protect accepted drawing outputs and the reference 29/87/26 engineering relationships. No drawing fixture or presentation redesign is included.

Benchmark environment: **Intel Core i7-9750H @ 2.60 GHz, 12 logical CPUs, 16 GiB RAM, macOS x64, Node v24.18.0**. Each final case ran once in a fresh process, sequentially, with no concurrent task test/build/browser checks. Other host applications were not controlled. The 11-panel case is an actual one-drawer cabinet; 29 is the actual reference geometry with explicit illustrative process/material inputs; 100/500 are validated generated rectangular MFC source collections with one explicitly assigned shared project process. Every case uses the real applied projection and candidate assembly. No fixture substitutes nominal cutSize for a blank.

| Components | Placed / sheets | Raw utilisation | Solve + current revalidation | Full pipeline | Old-space cap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Small cabinet: 11 | 11 / 3 | 29.4134% | 0.693 s | 3.316 s | 4 GiB |
| Reference: 29 | 29 / 3 | 44.0887% | 1.917 s | 8.253 s | 4 GiB |
| Generated: 100 | 100 / 5 | 88.5816% | 5.493 s | 22.512 s | 4 GiB |
| Generated: 500 | 500 / 26 | 84.3973% | 42.741 s | 163.401 s | **6 GiB** |

“Full pipeline” includes fixture/input capture, actual applied calculations, job preparation, solve with current-source revalidation, and another independent current-source/layout validation. The receipt records each stage, exact work counts and end RSS, not peak memory. End RSS was approximately 0.49 / 0.94 / 1.06 / **4.58 GB** respectively. The 500 case exhausted the explicit **1,000,000 placement-work-unit budget after four strategy attempts**, retaining a validated full-demand result; the smaller jobs completed all eight strategies. None is claimed globally optimal.

**Two earlier 500-component runs failed at a 4 GiB old-space limit during source revalidation**, before/after the temporary-allocation change. No layout from either failure is exposed as usable. The successful 6 GiB run proves this configured heuristic case, **not browser-scale 500-component capacity**. Exact repeated source/process fingerprint data and current revalidation remain substantial memory/latency constraints. Reducing that footprint and running capture/solve/validation off the UI thread are required before 5N.1B promises larger jobs. These are actual observations, not capacity guarantees or production machine verification.

Reproduction uses installed tools:

```sh
npx tsc --noEmit
npm run lint -- --max-warnings=0
npm test
npm run build -- --webpack
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-5n1a/compiled
DRAFTELM_NESTING_SCOPE=examples NODE_PATH="$PWD/node_modules" node --max-old-space-size=4096 scripts/check-sheet-optimisation.mjs
# Repeat each target in its own process (11, 29, 100 at 4096 MiB):
DRAFTELM_NESTING_SCOPE=benchmarks DRAFTELM_NESTING_CASE=100 NODE_PATH="$PWD/node_modules" node --max-old-space-size=4096 scripts/check-sheet-optimisation.mjs
# The observed successful 500-component case required 6144 MiB:
DRAFTELM_NESTING_SCOPE=benchmarks DRAFTELM_NESTING_CASE=500 NODE_PATH="$PWD/node_modules" node --max-old-space-size=6144 scripts/check-sheet-optimisation.mjs
# Existing Chrome scripts: check-manufacturing-outputs, check-manufacturing-processes,
# check-draggable-inspection (core), check-manual-inspection (all).
# DRAFTELM_PLAYWRIGHT_MODULE points to the existing local @playwright/test package.
# DRAFTELM_COMPILED_ROOT and DRAFTELM_UX_ARTIFACTS select compiled inputs/fresh evidence.
```

## Trust boundary and next phase

Results/placements explicitly remain planning-only, `productionEligible=false`, `manufacturingReady=false`, `trustedProductionItems=[]`. The existing `assessNestingEligibility` still rejects admission because authenticated applicable approval/evidence/scope/currentness/revocation infrastructure does not exist. Local references, calculations, fingerprints and successful validation cannot supply that authority. There is no planning-to-trusted conversion or production export.

**5N.1B** can build stock/settings authoring and a 2D visual workspace on this engine after addressing the measured performance constraints: reduce repeated provenance/fingerprint memory, run capture/solve/validation off the UI thread, bind request/result tokens to current inputs, support cancellation/stale-result rejection, expose partial scope and all blockers/unplaced IDs, and preserve the one retained furniture WebGL context. Worker execution alone is not a remedy for the measured heap requirement. Add toolbar entry, material groups, sheet navigation/canvas, component selection, zoom/pan, utilisation and warnings only when functional. **5N.1C** owns linked inspection, exact physical labels and planning reports. **5N.2** owns advanced/mixed-format optimisation, persistent offcuts/reuse and manual editing with renewed guillotine validation. CNC contour nesting, postprocessors, toolpaths, DXF/DWG, automatic drilling/routing, supplier purchasing and production release remain out of scope.

Deferred drawing backlog remains: better available-sheet utilisation and largest suitable conventional scales, global balloon clearance, fewer unnecessary schedule continuation pages, compatible process-information sharing without lost traceability, then Customer improvements. The configured illustrative Detailed Engineering package's **27 sheets** require a later documentation-density review; no necessary manufacturing information or existing drawing fixture is removed here. Current reference Workshop/Detailed/Custom **13/18/17**, illustrative D **18/27/18**, Customer outputs, 29 physical IDs, 87 nominal measurements, 26 core relationships, BOM, pins, reviewed Apply/drafts/Undo/Restore/Save/Open, numeric/direct dragging, camera/cancellation, unverified purchasing exclusions and one active WebGL context remain protected.
