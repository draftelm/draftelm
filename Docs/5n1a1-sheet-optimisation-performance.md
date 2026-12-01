# Phase 5N.1A.1 — Beam Saw / Panel Saw Cutting Optimisation performance

1 December 2026. Planning-only performance and browser execution foundation; the professional visual workspace remains Phase 5N.1B. See the [machine-readable receipt](5n1a1-validation.json) for the exact trials, memory samples, stage measurements, output hashes and verification results. No commit, push, reset, history rewrite or historical evidence deletion.

## Actual baseline and scope

Starting HEAD was `6bb3007` (completed Phase 5N.1A), with a clean working tree. This supersedes the brief's historical uncommitted-work report. `96761c8` remains the earlier manufacturing checkpoint. The original 116 feature inventory, subsequent features, authoritative geometry, 29 physical reference panels, 87 nominal measurements, 26 core relationships, drawings, project format, reviewed Apply, process Undo/Restore, draft isolation and viewer XYZ/camera ownership remain protected.

Read the actual 5N.1A solver/validator/job/benchmark, applied projection, process input capture, eligibility adapter and manufacturing contracts. The expensive path was not primarily rectangle placement: fixture capture rebuilt a complete projection during assembly; job creation and both current-source checks rebuilt it again. Every planning candidate also called the production admission adapter, which recalculated its dimensions and serialized complete results despite being unable to grant production authority.

## Manufacturing meaning and kerf

The intended equipment is an **industrial CNC beam saw or dimensional panel saw**. Beam Saw / Panel Saw Cutting Optimisation is the customer-facing term. The internal guillotine-separable algorithm describes a mathematical class of recursive rectangular straight-cut partitions, not a physical guillotine machine. Every accepted cut still crosses its current rectangular parent, never a required blank. Parent-before-child order, decimal blank sizes, actual cut-strip widths, trimming, grain, rotations, faces, thickness and stock compatibility remain independently validated.

The product owner supplies **3.0–4.4 mm when cutting MDF** as typical industrial context. This is not a universally verified machine specification, a production default or the only valid range. Actual saw kerf remains an explicitly configured decimal value for the applicable blade and machine setup. It is distinct from blade body thickness, edge compensation and pre-milling. A deliberately configured mathematical zero is allowed for analytical fixtures; it does not establish a physically applicable saw configuration.

Analytical tests use 0, 3.0, 3.2, 3.5, 4.0, 4.4 and 6.25 mm. For two unchanged 100 × 100 mm blanks on `(200 + kerf) × 100` stock, expected internal loss is exactly `100 × kerf`, one cut, no residual and no trailing kerf. Separate asymmetric perimeter exclusions verify the total-trim convention and no double charging of boundary cuts. Missing, negative, nonnumeric, NaN and infinite kerfs fail. No component blank is reduced to compensate.

The manufacturing dimension engine remains the existing rectangular pre-faced MFC process family. MDF, painted MDF, plywood, veneered panels, laminated panels and other verified boards need independently established construction, face, finishing and thickness rules before activation. No process family was silently enabled.

## Measured bottlenecks and changes

Export instrumentation on the fresh 29-panel baseline measured 8.35 seconds total, including 5.32 seconds in canonical fingerprint generation, 406 dimension calculations and five complete applied projections. Inclusive times overlap and must not be added. The eight independent layout validations took about 133 ms; placement was a small share. A CPU profile and the original logs remain outside Git.

The final corresponding instrumented run made **58 dimension calculations and one complete projection**. Both existing dimension passes remain: pre-partition calculation and final exact-variant calculation. Canonical fingerprint time fell to about 661 ms; layout validation across all eight strategies was about 73 ms. The source-bound current checks totalled about 43 ms. Export instrumentation misses same-module private calls; per-strategy hooks explicitly measure the strategy, cut-tree construction, placement materialisation, independent validation and comparison. The receipt stores all eight strategy measurements. Stock resolution, orientations, compatibility partitioning, candidate assembly, metrics, preparation and serialization have separate stage receipts.

Changes:

- `applied.ts` keeps factory-owned **WeakMap receipts** containing detached exact source, manufacturing document, process configuration and project identity. Frozen projections are reused only after complete finite-JSON equality. Imported or caller-created projections are recalculated and compared. Collection of a projection releases its receipt; there is no unbounded global cache.
- `job.ts` keeps a weak receipt for factory-created frozen jobs. Current-source checks verify the projection's exact source and separately compare stock, settings, reviews, exclusions, project identity and supplied projection. They no longer assemble a second entire job. Imported jobs retain full reconstruction checks. Stock/saw edits invalidate the job; the stock-independent dimension calculation can remain unchanged.
- Planning assembly uses explanatory eligibility reasons from the already verified projection. This helper cannot return a trusted production component. The public production-admission adapter retains independent dimension recalculation and complete result comparison, now without allocating escaped canonical strings just to test equality.
- Job candidate references stream the existing canonical JSON digest rather than materializing another giant escaped string. Tests prove identical legacy digest bytes, including JSON escapes and surrogate boundaries. The canonical manufacturing fingerprint policy and immutable process/rule pins are unchanged.
- The solver indexes stock sheets and residual leaves, preserves original node-order traversal, replaces cut nodes by their stable internal array index and avoids repeated cloning of immutable placement evidence. Separate sheet roots remain detached. Unused trial-sheet references are released. It retains the best validated incumbent and only the current attempt, preserving all eight strategies, objective priorities, ties and work units.
- Independent validation compares complete process/frame/face evidence directly instead of repeatedly serializing it. Tree partitions, all occurrence/dimension/stock checks, overlap, kerf, cut order, bounds and material reconciliation remain independent of packing.

The remaining large-job problem is **expanded legacy provenance**, especially per-occurrence `inputFingerprint` and unresolved variant signatures embedding escaped source snapshots/process assignments. On the 100-panel fixture, one input was about 478 kB as JSON, one result about 1.14 MB, an input fingerprint about 718 kB, and a variant fingerprint about 723 kB. These are diagnostic serialized sizes, not independent retained heap measurements. They grow with the source collection and repeat across occurrences. Compact transport removes that duplication on the wire, but the inherited dimension contracts still expand inside workers. Replacing those contracts safely is further engineering work.

## Compact evidence and transfer

`compact.ts` encodes finite plain JSON as an immutable, versioned record DAG. Object keys are sorted for stable traversal; arrays retain order. Equal immutable records and strings share table entries. JSON-valued provenance strings are factored only when exact JSON round-trip is possible; their original property order and text remain exact on expansion. Nonfinite data, cycles, sparse arrays, invalid/forward references, duplicate keys, unknown records and excessive expansion are rejected. Caps are 250,000 records, depth 80 and 256 MiB estimated expanded data per rooted record; these are resource guards, not manufacturing capacities.

The complete source bindings, exact occurrence and variant identities, initial blank U/V/T, catalogue/process/rule evidence, frame/physical axes, faces, edges, grain, reviewed orientations and compatible stocks remain resolvable. Temporary solver rectangles hold stable candidate references rather than cloned explanatory provenance.

Returned geometry uses exact candidate indices instead of repeating blank/frame/pin/fingerprint objects for every placement. An invalid index or occurrence mismatch fails. An attempt to override omitted authoritative evidence fails. Acceptance restores evidence from the authoritative job and independently checks all numeric placement/tree data. A compact identifier never grants approval.

The existing reference uses four noncryptographic 32-bit FNV-style lanes over canonical UTF-16 JSON. It is consistency metadata with an accidental-collision assumption, not a security signature or proof of approval. Streaming preserves those bytes. The preparation header digests the canonical compact capture, with exact full-source equality before retention and independent full-demand comparison in acceptance. Variant grouping still compares full signatures; hashes alone do not merge incompatible evidence.

Final compact wire sizes are approximately 120 kB / 216 kB / 610 kB for 11 / 29 / 100 components. At 100 components, one observed isolated trial spent about 0.80 s preparing compact evidence, 5 ms serializing it, 25 ms structured-cloning the packet and 1.60 s expanding it. These expensive operations belong in workers. Raw binary transferables were not justified: dimensions/identities survive normal structured cloning, and the normalized JSON packet is already small. The benchmark reports transfer costs separately from the baseline-equivalent pipeline.

## Worker protocol and independent acceptance

Next.js 16.3.5 uses the existing Webpack build. `new Worker(new URL(..., import.meta.url), {type:'module'})` emits separate browser assets. Workers import pure domain modules, not server IO, React, drawing exporters or WebGL. No dependencies or Next configuration changes were needed. Pure solver/preparation functions still run in Node.

The preferred `PreparedPlanningClient` receives an exact applied source/document/process capture, explicit stock/saw settings, exact per-occurrence supplemental layout selections and exclusions. Selection is bound to that entire detached capture; the worker derives the existing review fingerprints from the actual calculated candidates. Known engineering constraints cannot be relaxed. No full derived projection is sent from the UI.

1. Main thread detaches the input, computes its compact source/configuration binding, creates a unique job identity and starts a preparation/solve worker.
2. The worker calculates the real applied projection, assembles candidates and the job, evaluates all budgeted strategies and independently validates each candidate layout. It returns one compact job/evidence table and one result.
3. The client checks current exact inputs, terminates that worker and launches a **fresh independent acceptance worker** with the original captured source and submitted output. The small raw capture is transmitted again deliberately so acceptance can rebuild demand from authority rather than accept solver-supplied blank dimensions. No second expanded applied projection is sent by the main thread.
4. Acceptance reconstructs the real current projection/job, compares the complete submitted job to it, resolves result references and runs the independent current-layout validator. A corrupted candidate table or layout fails.
5. Only a correctly bound verification response plus another exact current-source comparison allows the main thread to retain the frozen indexed result. Full explanatory strings stay off-thread until specifically required.

One worker is active at a time. This isolation deliberately costs another projection and transfer; browser timings therefore include more verification than the baseline Node pipeline. The alternative `PlanningWorkerClient` accepts a factory-prepared current job, with explicit applied-source and stock/settings bindings, compact input, compact output and independent main-thread validation. It is suitable for bounded pre-existing captures; its encoding/expansion must not be put on the future UI's hot path. Use the preparation client for 5N.1B.

Protocol version, unique job identity, exact capture binding, compact input/evidence, settings, stage/work progress, validated output and structured failures are explicit. Messages/references and returned geometry are checked. Worker origin is not self-certification. Browser demand is limited to **100 physical panels including blocked demand**, checked before spawning and again in the worker. Pure Node solver contract caps remain unchanged.

## Progress, cancellation, currency and lifecycle

Progress reports preparation, actual strategy N of configured M, independent candidate validation, best-result selection and independent source acceptance. It reports actual work counts, with no fabricated percentage or time estimate. There are at most three strategy-stage messages per attempt plus completion/preparation/acceptance. No per-fit message allocation.

Cancellation **terminates** the active worker because a synchronous solver cannot process cancellation messages while busy. It rejects the job with `cancelled`, releases listeners/timers/resources and never publishes a partial solution. Replacement rejects the old job with `replaced`. Late callbacks check the active owner/identity. Startup/unavailable workers, malformed messages, deserialization errors, invalid inputs, stale source, execution failures, resource limits and disposal have structured outcomes. A 120-second watchdog applies per worker stage; it is an operational failure limit, not a change to deterministic solver effort. There is no synchronous fallback.

A retained prior result is immutable and explicitly current or stale. Cancellation can preserve a prior current result; changed inputs mark it stale. The live owner getter must supply only applied manufacturing state. Material, edges, grain/faces, geometry, process/rule pins, Reviewed Apply, Undo/Restore, New/Open, reviews/exclusions, stock, saw kerf, trims and strategy settings are compared. Pending drafts and viewer-only XYZ offsets do not enter that capture. `invalidate()` covers explicit lifecycle changes; `dispose()` releases the owner on unmount/navigation. The internal harness also handles `pagehide` and fixture-worker cleanup. The future workspace must wire these owners; no public toolbar entry or workspace state store was added here.

The one-million-work-unit comparison budget, eight strategies, 1,000 component/sheet fixture limits, objective priorities and deterministic ties are unchanged. Work units count each residual/orientation fit evaluation; cut construction, sorting, validation and source preparation are separately size-bounded and measured, not silently relabelled placement work. Search completion, a validated limit-reached incumbent, zero placed demand, cancellation and execution/input/resource failures remain distinct. A valid zero-placement reconciliation is not evidence of global infeasibility. No global optimality claim.

## Performance, memory and layout quality

All measurements use the original 11/29 reference fixtures and 100/500 generated rectangular sources, actual manufacturing projections and equivalent solver settings. Hardware: Intel Core i7-9750H @ 2.60 GHz, 12 logical CPUs, 16 GiB RAM, macOS x64, Node v24.18.0. Other host applications and OS memory pressure were not controlled. Fresh final trials are three separate processes per successful case; these are repeated cold-process observations, not same-process warm capacity tests.

| Physical components | Historical full pipeline | Final median (range) | Historical solve/current checks | Final solve/current checks, median |
| --- | ---: | ---: | ---: | ---: |
| 11 | 3.316 s | 0.683 s (0.662–0.699) | 0.693 s | 0.053 s |
| 29 | 8.253 s | 1.677 s (1.648–1.874) | 1.917 s | 0.115 s |
| 100 | 22.512 s | 4.504 s (4.363–4.507) | 5.493 s | 0.241 s |
| 500 | 163.401 s, historical successful 6 GiB run | **No accepted result under 1 GiB old-space** | 42.744 s historical | Not reached |

Fresh pre-change reproduction gave 3.321 s for 11 and 8.353 s for the profiled 29 case, matching the reported baseline. Repeating historical 4/6 GiB 500-component attempts would be unreasonable; those measurements are explicitly historical. A bounded after-change 500 attempt failed during preparation at the 1,024 MiB old-space limit, with the fatal allocation reported around 7 seconds. The crash checkpoint confirms fixture capture had not completed. No ending/peak RSS receipt could be emitted after the fatal process exit; the external time utility also lacked the sandbox permission needed for its resource query. The heap was not increased to hide this failure.

The final 11/29/100 Node development timing targets are met; the 500 target is not demonstrated. Browser timings include the additional fresh demand reconstruction and must not be compared as equivalent Node pipelines.

| Components | Historical **ending** RSS, peak unknown | Final pipeline peak RSS range | Final peak including compact transfer exercise, median |
| --- | ---: | ---: | ---: |
| 11 | 493 MB | 193–196 MB | 220 MB |
| 29 | 940 MB | 355–360 MB | 421 MB |
| 100 | 1,061 MB | 552–594 MB | 662 MB |
| 500 | 4,577 MB | Not measured successfully | Resource failure; no valid comparison |

MB in this table is decimal. Fresh profiled 29 baseline measured 941.9 MB process high-water RSS. Final peaks use `process.resourceUsage().maxRSS × 1024`, independently of ending RSS. Trial receipts separately record ending RSS, JavaScript `heapUsed`/`heapTotal`, external allocations and ArrayBuffers at stage checkpoints and after transfer. Those heap snapshots are samples, not continuously measured heap peaks. Example final pipeline acceptance samples are about 89 / 222 / 401 MB heap used; external memory is about 2.03 MB per process. Actual old-space configuration is 1,024 MiB, with V8's reported total heap limit about 1,216 MiB; the historical successful caps were 4,096/6,144 MiB. All successful final process peaks, including the transfer exercise, are below 1 GB; this does not establish a 500-panel capacity.

All five illustrative JSON results are **byte-identical** before/after, including exact placements, stocks, dimensions, source/pins, rotations, cut trees, metrics, diagnostics and work counts. The 11/29/100 benchmark metrics and search metadata also match the historical receipts: 3 / 3 / 5 sheets; 29.4134% / 44.0887% / 88.5816% raw utilisation; 390 / 1,514 / 72,128 work units; all eight strategies. There is no poorer-layout or reduced-budget substitution. Intentional evidence SVG changes are terminology only; existing drawing fixtures are untouched.

## Production browser evidence and preservation

The opt-in `/internal/beam-saw-verification` harness is available in builds with `DRAFTELM_INTERNAL_VERIFICATION=1`; without that flag its page is unavailable. It constructs explicit illustrative supported MFC source captures in a separate fixture worker and uses the real applied manufacturing projection and production worker bundle. It is not a public workspace, production default, fake delayed operation or geometry bypass.

Production Chrome tests cover actual execution/progress, user typing while active, 100-component strategy cancellation, replacement, late saw-setting rejection, deliberately corrupted output, malformed real worker requests, initialization failure, repeated execution, disposal and resource cleanup. The harness creates no WebGL context. Existing output/workflow regressions separately verify the retained furniture context and applied dimensions, draft/review/Apply, Undo/Restore, Save/Open, stock/process blockers, Manufacturing and Customer outputs and responsive inspection.

Final production Chrome 158.0.8127.89, build `Xjo2vTc_he8QS5TtgRgm0`, passed **12 worker verification groups**, with zero page, console or network errors. Actual accepted jobs measured:

| Fixture / desktop viewport | Complete worker pipeline | Synchronous start | Maximum active-job heartbeat gap | Observed long tasks |
| --- | ---: | ---: | ---: | ---: |
| 29 panels / 1440 px | 4.080 s | 33.5 ms | 36.2 ms | 0 |
| 100 panels / 1440 px | 11.072 s | 33.0 ms | 41.1 ms | 0 |
| 11 panels / 390 px emulation | 1.652 s | 22.2 ms | 31.1 ms | 0 |

The fixture-construction workers took about 48–65 ms with maximum observed main-thread heartbeat gaps below 17 ms. User typing succeeded during real preparation/optimisation. All observed worker counts returned to zero, with at most one active worker. The independent acceptance pass accounts for additional browser time; the browser 100-panel pipeline exceeds the proposed 10-second target even though the baseline-equivalent Node pipeline meets it. These are active-window observations, not a guarantee that every lifecycle task on every device is below the long-task threshold.

The complete automated suite passed **1,621 tests (57 additions)**, zero failures/skips/cancellations; standalone TypeScript, zero-warning lint and production Webpack also passed. The same final build passed **17 existing workflow groups / 27 captures**, with zero page, console or network errors and exactly one active WebGL context per capture. This includes draft isolation, reviewed Apply, process Undo/Restore, Save/Open, real Workshop/Detailed and Customer PDFs, 1440/1024/390 px inspection and three non-default cabinet cases.  Main-thread heap snapshots exclude workers and are **not peak browser process memory**. Worker/whole-browser peak memory was not reliably measurable here. Desktop Chrome mobile viewport emulation does not qualify physical mobile hardware. Generic worker timing can vary with the desktop's load.

## Reproduce and next phase

```sh
node node_modules/typescript/bin/tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-5n1a1/compiled
DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5n1a1/compiled DRAFTELM_BENCH_RECEIPT=/private/tmp/bench-100.json node --max-old-space-size=1024 scripts/benchmark-sheet-performance.mjs 100
# Add DRAFTELM_PROFILE=1 for inclusive/exclusive export-stage profiling.
# Repeat each 11/29/100 command in a fresh process; transfer costs are separate.
DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5n1a1/compiled DRAFTELM_NESTING_SCOPE=examples DRAFTELM_NESTING_EVIDENCE=/private/tmp/beam-saw-examples node --max-old-space-size=1024 scripts/check-sheet-optimisation.mjs
node node_modules/typescript/bin/tsc --noEmit
npm run lint -- --max-warnings=0
npm test
DRAFTELM_INTERNAL_VERIFICATION=1 npm run build -- --webpack
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4321
# In another terminal, with the existing external Playwright installation:
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test node scripts/check-sheet-workers.mjs
DRAFTELM_PLAYWRIGHT_MODULE=/private/tmp/draftelm-9c-tools/node_modules/@playwright/test DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5n1a1/compiled DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5n1a1/workflows node scripts/check-manufacturing-outputs.mjs
```

The pre-change compiled source is retained outside Git at `/private/tmp/draftelm-5n1a1/baseline`. To regenerate it, extract `6bb3007` into a new temporary directory with `git archive` and compile its unchanged tests; do not reset the working tree. The original benchmark script and fixture settings remain reproducible. Use the historical 500 receipt rather than routinely repeating known high-memory baseline failures. CPU profiles, crash logs, screenshots, browser run streams and expanded results remain under `/private/tmp/draftelm-5n1a1/`, outside Git. Concise measurements and output hashes are retained in the phase receipt.

**Ready for Phase 5N.1B within the explicitly bounded planning envelope.** Implement the professional 2D visual workspace using compact result references and the preparation client, explicit stock/kerf/trims, current/stale status and lifecycle hooks. Preserve one existing furniture WebGL context, exact source/pins and engineering outputs. Profile target devices and representative real material configurations before raising the 100-panel browser limit. Expanded provenance remains the blocker for 500-panel capacity.

All results remain `productionEligible=false`, `manufacturingReady=false`. No production export, trusted approval, CNC contour nesting, toolpath, G-code or postprocessor exists. Future verified profiles must distinguish CNC beam saws, dimensional panel saws and other verified straight-cut families and establish actual blade/setup kerf, trimming, clamps/pressure beam, minimum strips, cut directions, recuts and handling requirements. Generic recursive feasibility is not a machine program or verified compatibility with a particular controller.
