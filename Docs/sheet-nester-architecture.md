# Beam Saw / Panel Saw Sheet Nester architecture — through Phase 5N.1A

**Current performance and execution foundation — Phase 5N.1A.1 (1 December 2026):** [Implementation, operating limits and regeneration](5n1a1-sheet-optimisation-performance.md), [machine-readable evidence](5n1a1-validation.json). This supersedes earlier worker/performance proposals below. The source-bound preparation client moves manufacturing projection, candidate assembly, eight-strategy search, compact evidence preparation and independent source reconstruction/acceptance into browser workers. A session runs one worker at a time; the solve worker is terminated before a fresh acceptance worker starts. The main thread compares exact detached applied-source/settings snapshots before retaining an immutable indexed result. Cancellation terminates the active worker, replacement rejects the old promise, and dispose/New/Open/navigation owners release workers and listeners. No synchronous fallback or public toolbar entry is added. The ready-job worker client remains available for already prepared, verified captures; use the preparation client for the future workspace to avoid large main-thread encoding/expansion.

**Manufacturing terminology:** the intended equipment is an industrial CNC beam saw or dimensional panel saw. The internal guillotine-separable algorithm names a mathematical class of recursive rectangular straight-cut partitions; it does not describe a physical guillotine machine. Each cut spans its current parent region and preserves component blanks. Generic straight-cut feasibility does not certify clamps, pressure beams, minimum strips, permitted recuts, handling or an executable machine program. Those require future verified machine profiles; no such limits are invented here.

**Saw kerf:** the product owner supplies **3.0–4.4 mm when cutting MDF** as typical industry context, not a universally verified machine specification or default. Actual kerf must be explicitly configured for the applicable blade and setup, preserving decimal millimetres. Positive values outside that range remain valid. Analytical zero is supported as a deliberate mathematical fixture, not a physically established saw configuration. Kerf is distinct from blade body thickness, component edge compensation and pre-milling. Perimeter trim includes its boundary-cut allowance; internal cut strips are accounted once. The dimension engine remains limited to the established rectangular pre-faced MFC family. MDF, painted MDF, plywood, veneered and laminated panels and additional verified boards need their own dimension/process evidence before activation.

**5N.1B boundary:** use immutable compact evidence references and exact occurrence IDs for a 2D workspace, wire the live applied source getter and invalidate/dispose hooks, show truthful stages/counts and current/stale prior results. Start conservatively with the measured 11/29/100 fixtures; 500 remains outside the supported envelope because inherited expanded dimension/provenance strings exceed a 1 GiB Node heap during preparation. Desktop mobile emulation is not physical-device capacity evidence. All layouts remain `productionEligible=false`, `manufacturingReady=false`; no production exports or controller program.


**Current implementation — 5N.1A (1 December 2026):** [Rectangular optimisation engine](5n1a-sheet-optimisation-engine.md) supersedes historical no-solver/combined-5N.1 statements below. Current applied initial blanks enter an explicit planning-only job with exact occurrence reconciliation, stock product/version/thickness/face/grain compatibility, source-bound supplemental layout reviews and explicit stock/kerf/trim/work settings. Up to eight bounded deterministic best-fit guillotine strategies retain a recursive binary cut tree and topological cut order. An independent validator rejects invalid geometry, kerf, stock, identity, source and area partitions. No full workspace, production admission, machine program, CNC or offcut inventory is implemented; readiness remains false. See [actual validation and performance](5n1a-validation.json). Phase 5N.1B must keep expensive source revalidation/solve work off the UI thread and reject stale/cancelled results.

The trim convention is total perimeter exclusion **including boundary-cut allowance**; internal kerf is charged separately from actual parent cuts. Raw yield is initial-blank area / raw used stock area; usable yield uses the trimmed region. Residual leaves are reuse-unassessed rectangles. Blocked/excluded project demand stays visible and partial planning is never a complete project estimate. Production remains behind the existing absent authenticated approval/evidence/scope/revocation service. Planning arithmetic does not relax that gate.

The measured 500-component case placed all 500 on 26 sheets at 84.3973% raw utilisation under a one-million-work budget, but required a 6 GiB Node old-space cap after two 4 GiB failures during revalidation. Its full pipeline took 163.401 s on the recorded laptop. This is neither a capacity guarantee nor browser readiness: repeated source/process pin data needs memory reduction, alongside worker execution and cancellation, before a visual workspace promises large jobs.

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

**5D.5C.1 current handoff:** [Reusable process configuration](5d5c1-manufacturing-process-configuration.md) is now integrated with local project/company catalogues, exact pinned assignments, reviewed Apply, non-production previews and strict optional project persistence. Individual/group/default precedence, per-edge replacements, recomputation and a future trusted approval/revocation resolver interface are implemented. The previous paragraphs describing all workflow integration as future work are historical.

**Next: 5D.5C.2 output integration**, including separate finished/prepared/initial-cutting fields, manufacturing variant refinements, BOM/schedule/Workshop/Detailed drawings, explicit eligibility display and trusted nester input assembly. Existing nominal outputs remain unchanged here. There is still no authenticated current approval/evidence/revocation service, eligible production cutting component, exact stock/job setup or solver. Process arithmetic and a local profile checkbox cannot satisfy that gate. Face/reversal/rotation/stock-layout constraints remain explicit future requirements; no guessed defaults. Kerf/trims remain job-level data and Sheet Nester is not implemented. `manufacturingReady=false`.


**30 November 2026 update:** [5D.5A](5d5a-manufacturing-dimension-architecture.md) establishes inactive dimension architecture only. The staged prerequisites are 5D.5A → 5D.5B deterministic engine → 5D.5C workflow integration → 5N.1 Visual Sheet Nester. No trusted production cutting blanks exist yet.

**5D.5B superseding handoff:** [The isolated engine](5d5b-manufacturing-dimension-engine.md) now calculates only explicitly applicable rectangular pre-faced MFC finished-envelope inputs through preparation and applied edging. `assessNestingEligibility` recomputes current inputs/binding and rejects nominal-only/unresolved/illustrative data, stale/altered source/rule/process/approval assertions, missing stock, incompatible material/thickness/grain and unresolved face/rotation compatibility. It deliberately cannot mint a `TrustedNestingComponent`: trusted current authority, applicability/scope/evidence and revocation resolution do not exist. The reserved handoff now includes a deterministic manufacturing compatibility signature and exact rule pins. Future 5C/5N.1 must reconcile every occurrence/quantity once, resolve actual stock and authenticated current scoped approval before solve/export. No nesting, sheet utilisation, cut sequencing or live output exists. Legacy `cutSize` remains nominal and is excluded from admission; machine/job kerf and sheet perimeter trims remain separate from component allowances. Read the 5A handoff below as historical architecture; [current rule contract](manufacturing-dimension-rule-contract.md) governs the implemented assessment.


Future dedicated workspace · 28 November 2026 · no optimiser, production layout or application source is implemented here.

## Production gate

**Phase 5D.5 is a prerequisite for verified cutting dimensions.** Current nominal BOM `cutSize`, CP dimensions, physical frame size and stock-blank grouping are not verified production blank requirements. Do not feed them to a production optimiser, even if all rectangles fit attractively on a sheet. Never calculate or export a production cutting layout using unverified nominal sizes.

Before that prerequisite is complete, a Nester entry may show a read-only eligibility/requirements view or an explicitly separate synthetic demonstration. It must not calculate job cutting layouts from current nominal panels. No production sheet count, utilisation, cutting-list or PDF is offered as usable output. Synthetic examples need original artificial IDs/values, persistent DEMONSTRATION labels and no automatic transfer into a real job.

Even after verified cuts are implemented, current project `manufacturingReady=false` remains. A validated nesting candidate does not approve hardware, machining, safety, materials or release. Manufacturing release is a separate future authority.

## Original Sheet Nester wireframe

```text
┌ Sheet Nester · Chest of drawers · revision [Details]       Preliminary ┐
│ [Beam saw / panel saw] [Contour nesting: future]    [Validate inputs] [Optimise]   │
├────────────────────┬──────────────────────────────┬────────────────────┤
│ MATERIAL / STOCK   │ Sheet 1 / exact stock board  │ SELECTED PART      │
│ Board version ...  │ [Fit] [Zoom] [Select] [Move]  │ physical occurrence│
│ Thickness ...      │ ┌──────────────────────────┐ │ BOM / variant refs │
│ Sheet size ...     │ │ trim boundary            │ │ Verified blank ... │
│ Face / grain ...   │ │  ┌──────┐  ┌─────────┐    │ │ Stock / grain ...  │
│ Kerf: not supplied │ │  │Part A│  │Part B ↑ │    │ │ Edge treatment map │
│ Trim: not supplied │ │  └──────┘  └─────────┘    │ │ X [...] Y [...]    │
│ Spacing: unresolved│ └──────────────────────────┘ │ Rotation [allowed] │
│ [Resolve inputs]   │ exact labels + grain arrows │ [Validate move]    │
│ Unplaced parts ... │ Sheets / utilisation: gated │ [Reset placement]  │
├────────────────────┴──────────────────────────────┴────────────────────┤
│ BLOCKED: verified cutting dimensions unavailable (Phase 5D.5)          │
│ Production Optimise / PDF / cutting-list export disabled              │
└────────────────────────────────────────────────────────────────────────┘
```

The schematic rectangles show layout intent only, not calculated furniture cuts. Fields remain unresolved until supplied and verified where required. Optimise/production export are disabled in the present baseline. A user-supplied zero is different from a blank/unknown value and still needs an appropriate process basis.

## Reuse and authority

| Existing system | Reuse | Limit |
| --- | --- | --- |
| Furniture engine, original BOM, physical occurrence IDs | Bind demand to exact parts/quantities, reconcile totals | Nominal geometry does not establish cutting blanks |
| `manufacturing/topology.ts` and `panelView.ts` | Stable physical edges/faces, signed U/V/T frame and orientation transforms | Screen Left/Right is not a stock or cutting axis |
| `manufacturing/variants.ts` | Retain finished-requirement variant and stock-blank group provenance | Current partitions are not a cutting solver; unknown/provisional groups remain occurrence-specific |
| Catalogue pins and material/stock orientation | Exact versioned definitions, supplied product identity/reversal constraints | A material description or generic `demo-sheet` is not purchasable sheet stock |
| Manufacturing schedule/review proof | Exact labels, applied requirements, missing/stale information and issue navigation | Its nominal dimensions/finished Not specified cells must not be reused as verified cuts |
| Drawing vector/PDF primitives | Future paper-space cutting-layout report and legend | Layout export needs its own validated source contract and cut-sequence evidence |
| Current selection/inspector pattern | Linked exact part selection and readable/exact reference actions | Sheet placement is separate from geometry, 3D viewer movement and applied property editing |

Use a dedicated SVG or 2D canvas for sheets; it needs no second WebGL renderer. Preserve the one live furniture WebGL context for optional linked inspection. Share exact selected component IDs as appropriate, while a placement selection also identifies the specific sheet and placement record.

## Phase 5D.5 required cutting contract

Define and verify the distinction between nominal model size, finished size and cutting blank size, including construction/process-specific edging/lipping deductions, trimming/machining/finishing allowances and the affected physical edges/faces. Do not invent a universal deduction formula. A required allowance may be explicitly zero only with the applicable verified rule/evidence; unknown never means zero.

An eventual cutting requirement should contain at least:

- Project ID, engineering revision, applied manufacturing fingerprint, occurrence ID, source BOM ID and manufacturing variant ID; exact pinned material/stock definition and thickness.
- Verified rectangular cutting length/width/thickness in explicit units, physical axes, permitted rotations/reversal, face orientation and grain direction/sense restrictions.
- Applied edge/face requirements and the reviewed process/rule version that maps nominal/finished geometry to cutting size, with no double deduction in the optimiser.
- Evidence/reviewer/verification scope and status, source fingerprints, rule version and invalidation/revocation state. Status is field/scope-specific, not a blanket release claim.
- Explicit scope and quantity reconciliation; nonrectangular/unsupported parts remain unplaced/blocked with reasons.

This is a future contract, not an addition to schema v1 or a claim that current `finishedDimensions` are established. Revalidate immediately before solving and again before export. Parameter edits, material/pin/edge/face/grain/process changes or evidence changes invalidate the affected job. Remove stale result usability, preserve it only as clearly historic evidence and require new validation.

## Phase 5D.5A trusted dimension handoff

The inactive `TrustedNestingComponent` proposal in [dimension contracts](../src/manufacturing/dimensions/contracts.ts) describes exact physical occurrence IDs, reconciled quantity, original manufacturing variant/BOM, engineering/applied/source revision, eligible initial cutting blank U/V/T in mm, raw thickness, exact pinned material and stock, grain/sense, permitted rotations, active face/reversal, physical edge frame, process/profile version, result fingerprint, scoped authorisation and zero unresolved requirements. A type annotation cannot confer trust; future admission must resolve authority, recheck all pins/revisions and reconcile occurrences exactly once immediately before solve/export. This phase implements no admission function or nester.

Nominal BOM `cutSize` and size-sorted drawing display axes cannot populate that contract directly. Manufacturing U is length and V width even when V is longer; preserve signed physical edge/face/grain mapping when rotating a blank. Keep distinct finished variants where edge treatment, finish allowances, grain or applicable rules differ; compatible cutting rectangles can share stock only with reviewed evidence.

Keep saw kerf, stock-sheet trimming, actual sheet sizes/quantities, guillotine restrictions, minimum reusable offcut and cutting sequence in the machine/job layer. Never subtract kerf from finished dimensions or apply component compensation a second time. See the [rule contract](manufacturing-dimension-rule-contract.md) and [pending engineering decisions](manufacturing-dimension-engineering-decisions.md). Current readiness remains false.

## Exact stock-board grouping and inputs

First partition by exact compatible stock definition: pinned product/version, material/substrate/grade, thickness, decor/finish and face requirements, grain/stock-axis restrictions and permitted reversal. Then resolve exact available sheet sizes and user-supplied inventory/quantity constraints within that definition. Do not collapse two supplier products because their display name, nominal thickness or colour matches. Identical base board may still require face/finish/grain separation. Cross-version pooling requires explicit reviewed equivalence evidence; it is not a UI filter option.

Keep the original finished manufacturing variant IDs even where two different parts use compatible verified blanks on the same sheet. Placement never merges finished part identity. A required material/stock equivalence decision has an engineering owner, not an optimiser guess.

| Input | Required source / meaning | Unknown/conflict behavior |
| --- | --- | --- |
| Stock sheet length/width/thickness, units, quantity | Exact user/company stock-board record with provenance; match verified requirement | Block relevant group; no guessed standard sheet size |
| Grain and stock direction/reversal | Pinned applied constraint and exact sheet axes/face | Block unresolved direction-sensitive group; no free rotation inference |
| Saw kerf | Supplied actual process/machine/setup record with units, version/evidence and allowed scope | Blank never becomes a default machine value; block production solve |
| Trimming allowances | Explicit stock-edge allowances (potentially four different edges), process basis and usable region | Unknown blocks; validate nonnegative values and remaining usable area |
| Part spacing | Explicit process rule defining separation, handling and/or exclusion zones | Must specify whether it includes kerf; do not count kerf twice or substitute it silently |
| Edge treatment requirements | Source-bound physical edge map + Phase 5D.5 rule output | Missing size-affecting treatment/process evidence blocks blank verification |
| Process/machine constraints | Supplied panel-saw setup: cut direction/stages, minimum strips/clamps and other actual constraints if applicable | No supplier/machine parameters invented; unsupported constraint blocks claimed feasibility |
| Demand scope | Explicit complete or selected occurrence IDs/quantities | Selected scope labelled on result/export; omitted/unplaced parts listed and reconciled |

Empty values stay Not supplied/Not verified. No supplier inventory API, sheet-price database or machine catalogue exists in the current app. The workspace may author provisional records in a future phase, but entering them is not verification. A reviewer must establish applicability to the actual job/process.

## Beam saw / panel saw cutting optimisation versus contour nesting

The first candidate optimiser is **Beam Saw / Panel Saw Cutting Optimisation**. Its result includes an ordered cut tree/sequence whose cuts pass fully across the current rectangular subpiece, account for actual kerf/trims, obey the supplied process constraints and reconcile every placed part. Rectangle packing alone is not proof a panel saw can cut the layout. The mathematical strategy may use bounded guillotine-separable partitions and explicitly report more complex cut sequences as unsupported.

**CNC nesting is a different future workflow.** It can require nonrectangular contours, cutter/tool clearances, hold-down/clamps/vacuum, lead-ins, drilling, tabs, machining order, compensation, machine coordinates and validated postprocessing. None is implied by drawing rectangles on sheets. No CNC toolpaths, G-code or machine-ready export is in this plan's initial scope. Reserve a clearly unavailable future process option rather than implying a straight-cut layout is an executable CNC beam saw or contour program.

Algorithm choice is deferred to an implementation experiment using original synthetic verified inputs. Record solver/version, deterministic seed where relevant, objective order, elapsed limit and reason for termination. Describe results as **best candidate found**, not globally optimal, unless optimality is actually proven. Report sheet count and material yield; do not optimise unspecified cost or machine time. Long solves run in a worker with cancellation and a captured input fingerprint; a late stale result must never replace the current job.

## Layout and manual interaction

Use real mm-space coordinates with a defined stock origin, active face, grain arrow and trim boundary. A placement records sheet ID, occurrence ID, verified blank revision, X/Y, allowed quarter-turn and label orientation. The inspector maps transformed stock sides back to the original physical edge keys, so front/rear or edging instructions cannot swap on rotation.

Selecting a label/rectangle selects the exact occurrence, highlights it in linked inspection and shows verified cutting vs nominal vs finished dimensions with their distinct statuses. Show every component's readable name plus an unambiguous short reference; full exact identity is one action away. Repeated compatible parts keep separate placement IDs and physical labels.

Manual repositioning uses pointer drag and numeric X/Y with allowed rotations. During drag show a candidate and invalid reasons. On drop, recheck usable bounds, collisions, process clearances, grain/reversal/face, sheet-group compatibility and guillotine feasibility. A collision-free move can still break the cutting sequence. Such a move remains an invalid preview or requires explicit return/replan; never leave it exportable as a valid panel-saw plan. Do not apply changes to engineering positions, panel dimensions, BOM or manufacturing property records. Sheet moves are a separate draft/result transaction, not the 3D viewer's manual offsets.

Support undo/reset placement and candidate-level restore in a later manual-layout slice; maintain an explicit valid/dirty state. Solver rerun respects explicitly locked placements only when it can validate them; otherwise reports infeasibility without discarding work. Display unplaced/oversize/unsupported parts with exact reasons and quantities. Do not hide them to improve apparent utilisation.

## Counts, utilisation and conservation

For each exact stock group and the entire job, show sheet count, placed/unplaced counts, demanded/placed quantities and clearly defined area figures. Proposed definitions: gross purchased area, usable area after perimeter trims, sum of verified placed rectangle areas, and the residual after process losses. Report part-area/gross-area utilisation and optionally part-area/usable-area utilisation with explicit denominators. Calculate kerf losses from the actual nonoverlapping cut sequence; do not pretend a simple per-part area expansion always represents them.

Area checks must reconcile stock into parts, trim, kerf and remainder using a reviewed numerical tolerance; the tolerance itself is a computational check, not a manufactured part tolerance. Future reusable offcuts are a classified subset of remainder, not all unoccupied space. Under incomplete demand, display partial-job metrics and prevent a complete-job export claim.

## Export and persistence boundaries

Future PDF/cutting-list export contains exact stock definitions/sheet sizes, job/source revision and applied fingerprint, cutting requirement/process/solver versions, scope, labelled parts, grain and edge keys, supplied kerf/trims/spacing, sheet count/utilisation definitions, cut sequence, exceptions and status. Cutting-list rows bind back to every physical occurrence and BOM/variant; compare the PDF/list to the exact same validated result snapshot. Choose a file format/encoding and original schema deliberately; current standalone CSV/XLSX/DXF/machine exports do not exist.

Revalidate on export and cancel on source/process/result change. Missing inputs or unverified cutting sizes block production exports rather than appearing only as a footnote. Any synthetic demo export stays a separate visibly marked artifact without a production job identity. No output uses Approved for manufacture, and `manufacturingReady=false` remains.

Initial prototypes may keep job/results session-local. Durable stock/nest/offcut records require separately designed storage/versioning/migration; do not put them into strict schema-v1 project JSON without an explicit compatible schema phase. Existing project Save/Open must keep working and cannot imply it saved a nesting result until that persistence is implemented.

## Later capabilities

- **Offcut tracking:** stock identity, source sheet/face/grain, usable geometry, measured condition/defects, quantity, location, reservations and consumption audit; never assume a nominal remnant is reusable stock. Requires inventory ownership beyond current local library labels.
- **Continuous grain matching:** ordered occurrence groups, face/origin/turn constraints, same-sheet registration and process feasibility. Current authored matching requirements remain UNVERIFIED and are not satisfied merely because arrows align. Preserve group evidence even while the optimiser cannot process it; block affected production output or report unsupported scope explicitly.
- **CNC:** separate verified machining model and process/postprocessor acceptance. Cutting-size verification is necessary but insufficient.

## Implementation acceptance gates

| Slice | Acceptance |
| --- | --- |
| Eligibility workspace | Shows per-occurrence missing cutting/stock/process evidence and exact identity; production solve/PDF/list disabled; no real-job nominal nesting calculations |
| Phase 5D.5 contract | Verified cutting rules/evidence and stale invalidation; distinguish nominal/finished/cut; approved test fixtures from engineering review; preserve original nominal references |
| Verified stock/process input | Exact board/version grouping, all required values explicitly supplied with basis; conflicting/unknown grain, edging/kerf/trim/spacing blocks correctly |
| Beam saw / panel saw solver | Deterministic original rectangular fixtures, feasible cut tree, no overlap/trim/kerf/grain violations, quantity/area conservation, honest unplaced and timeout states; no optimality/CNC claim |
| Manual layout | Pointer/numeric moves revalidate all geometry/process/sequence constraints; invalid moves cannot export; undo/reset do not alter source geometry/BOM/variants |
| PDF/list export | Same captured validated result and provenance, exact labels/quantities, stale cancellation; current readiness false and hardware exclusion retained |

The [development roadmap](next-development-roadmap.md) keeps these gates separate. No stock dimension, kerf, trim, part spacing, machine limit, supplier identity or cost is fabricated by this architecture.


## Phase 5D.5C.2 planning-demand foundation

`dimensions/planning.ts::assemblePlanningCandidates` is a deterministic assembly seam, not a layout solver. It recomputes current applied projections, rejects stale/altered project inputs/results and reconciles every physical panel into a numeric candidate or structured exclusion. Complete arithmetic with exact material, process, raw thickness and grain is required. Each candidate preserves exact occurrence/quantity/variant, initial blank U/V/T, product and process/rule pins, frame, face/rotation Requirements, stock requirement, source identity and blockers.

Candidates carry `kind=calculated-planning-candidate`, `productionEligible=false` and blocked eligibility. Missing stock/layout constraints remain placement blockers even where numeric arithmetic is valid. `trustedProductionItems` stays empty, through the existing fail-closed trusted adapter. No booleans, filenames, URLs, local namespace or arithmetic result supplies authority/revocation evidence.

Stock U/V/thickness, kerf, perimeter trims, guillotine/sequence constraints and minimum reusable offcuts remain separate from panel preparation. No supplier sizes or machine values are invented. Phase 5N.1 may implement a separately labelled planning-only workspace after explicit stock/constraint configuration. Trusted production nesting/exports remain blocked independently. [Applied contract and limitations](5d5c2-manufacturing-output-integration.md).
