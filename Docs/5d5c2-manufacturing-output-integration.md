# Phase 5D.5C.2 — Manufacturing output integration and nester input foundation

30 November–1 December 2026. Product-owner Option B remains authoritative: the declared rectangular pre-faced MFC family uses finished component envelope geometry. Process rules calculate backwards. Nothing changes the source solids, joints, physical IDs, 87 reference measurements or 26 required core relationships. There is no nesting, machine export or manufacturing release. `manufacturingReady=false`.

The starting tree included uncommitted 10B, 5D.5A/B and 5D.5C.1 work and Deliverables. All inherited files remain. No reset, discard, automatic commit or push was performed. The fresh baseline was **1,449 passing tests**, not an inferred total from an earlier report. Final checks are recorded in [the validation receipt](5d5c2-validation.json).

## Actual authority and data flow

| Responsibility | Actual implementation |
| --- | --- |
| Authoritative geometry | Furniture project specification → `generateFurniture`; exact panels, positions, thickness axes, assemblies and nominal BOM |
| Project revision | `FurnitureResult.specificationRevision`; canonical source specification/engine binding, distinct from file revision and human drawing revision |
| Applied material/edges/faces/grain | Validated `PanelManufacturingDocument`; exact catalogue namespace, embedded product/version definitions and physical edge/face IDs |
| Physical U/V/T | `createPanelTopology` and signed `PanelOrientation`; U is never selected by the largest span |
| Effective assignment | `effectiveProcessAssignment`: individual → group → project default; exact snapshotted members and immutable embedded profile/rule pins |
| Calculation input | Existing `captureProcessDimensionInput`, including exact source, occurrence, material/edge pins, raw thickness, profile, overrides and supported construction |
| Arithmetic | Existing `calculateManufacturingDimensions`; no second compensation implementation in any consumer |
| New shared applied projection | `dimensions/applied.ts::createAppliedManufacturingProjection`; captured detached inputs, structured stage outputs, physical quantities and refined variant references |
| Inspector/BOM/schedule | One memoized projection in the existing `PanelManufacturingEditor`, passed to read-only consumers; existing logical navigation remains |
| Drawings/PDF | Exact applied process context captured in the drawing input; the same projection API generates bound results and rows; render/export validators recompute and compare |
| Future nester | `dimensions/planning.ts::assemblePlanningCandidates`; current source revalidation, exact candidate/excluded partitions, no layouts or solver |
| Existing trusted seam | `dimensions/eligibility.ts::assessNestingEligibility`; still rejects every production item because trusted approval infrastructure is absent |

The projection is ephemeral, detached and deeply frozen. Freezing it does not freeze applied records, source geometry or catalogue objects. There is no global result cache and no additional project store. The project ID, source binding, complete applied document and process configuration determine its source identity. Every occurrence also retains its full solver input fingerprint. Library editing alone cannot migrate an applied pin.

Current inputs are always recomputed on source/session changes. Invalid/stale manufacturing bindings withhold the projection; earlier values are not substituted. Within an output pass the same projection supplies the schedule and manufacturing component information. Drawings retain their captured applied source; the live export generation token cancels obsolete exports after source/configuration changes. Their frozen validation is not a claim that an old downloaded PDF is the latest project.

## Dimension partitions and terminology

| Stage | Meaning / presentation |
| --- | --- |
| Nominal design | Authoritative source geometry; XYZ and physical U/V/T are distinct from the legacy sorted L/W/T display |
| Required finished | Finished envelope only for an explicitly applicable supported construction assignment |
| Prepared substrate | Solver result after subtracting independently applicable effective physical edge build-up |
| Calculated initial cutting blank | Solver result after adding independently applicable preparation removal; always unverified here |
| Raw stock thickness | Explicit profile/material-compatible board input, separate from sheet U/V and machine settings |
| Finished thickness | Supported unchanged-thickness result/input, separate from edge-band nominal thickness |

Unknown values print **Unresolved**, never numeric zero. Unknown preparation can leave finished and prepared known while withholding the initial blank. Unsupported materials, face effects, lipping, changed thickness or unsupported sequences do not obtain fabricated blanks. Unsupported finished semantics remain explicit.

Shared presentation terminology distinguishes finished geometry established, manufacturing calculation available / unverified, partially resolved, calculation blocked, and production cutting eligibility blocked. No green ready-to-manufacture indicator is introduced. An applied profile is neither verified process evidence nor production authorisation.

The four illustrative fixtures remain non-production:

| Case | Finished U×V×T | Prepared U×V×T | Initial blank U×V×T |
| --- | --- | --- | --- |
| A | 896×200×18 | 892×196×18 | 893×197×18 |
| B | 600×400×18 | 600×400×18 | 600×400×18 |
| C | 600×400×18 | 598×400×18 | 598.5×400×18 |
| D | 600×400×18 | 597×399.2×18 | 597.75×399.4×18 |

Values retain binary64 precision; display formatting rounds to 0.001 mm without introducing an engineering tolerance. All compensation remains in 5B. E1/E2 affect U and E3/E4 affect V, including mirrored and rotated signed frames.

## Inspector, BOM, schedule and issues

The contextual **Size** tab contains the applied stage summary, profile/version, calculation and eligibility. Nominal design geometry is an expandable disclosure. Physical contributions, preparation, signed axes, rule pins, provenance, exact occurrence/variant, calculation explanation and unresolved requirements are available through the same summary's disclosure. Existing process editing controls remain the only editor.

The BOM retains its compact four-column physical-occurrence presentation and linked 3D model. Manufacturing dimensions expand in the existing quantity/size cell and selected-component details. Exact grouped occurrence access and both directions of selection are preserved. No extra wide column is added. The dock reports physical and manufacturing-variant counts independently of design groups.

The existing intelligent schedule retains its ten master business fields, material codes, surface/face requirements, edge identities, grain and matching data. Typed `manufacturingDimensions` adds the applied occurrence without overloading `cutSize`. Finished dimensions populate their existing field; prepared/initial blank and process status remain accessible in notes and expandable details. Role summaries still make no interchangeability claim. The full schedule also exposes a compact applied-stage disclosure in its first visible occurrence cell, avoiding horizontal traversal for essential dimensions while retaining all ten master fields. Printed schedule labels identify nominal L/W/T and finished physical U/V/T; status is explicit on every sheet.

The existing Issues views retain their property/design diagnostics and add calculation/process requirements. Repeated per-rule approval assertions become one project-wide approval blocker; stock/nesting and overall release blockers are separate. Exact process issue navigation rechecks its source/document/configuration proof. Supported material/face corrective actions use existing controls. A stale-source failure is visible instead of silently returning no issues.

Draft property and process forms never enter these outputs. Reviewed Apply replaces applied process state and recomputes. The existing stale-review/consent guards, explicit version migration and process-only Undo/Restore remain. Save/Open serializes inputs and exact pins, never derived stages, projection, undo history or planning candidates.

## Legacy cutSize audit

The audit used `rg -n 'cutSize|Cut size|cut size|cut-size' src tests scripts`; the initial result is retained outside Git at `/tmp/draftelm-cutsize-audit.txt`.

| Consumer | Disposition |
| --- | --- |
| Furniture BOM generator/types | Internal compatibility retained; explicitly documented nominal size-sorted geometry, never trusted cutting input |
| Furniture source validator | Retains nominal BOM reconciliation against actual panel geometry |
| Compact legacy BOM and dock | Explicit nominal labels; applied manufacturing stages are separate expandable typed data |
| Schedule and schedule presentation | Nominal display remains compatible; applied stages use `AppliedDimensionOccurrence`, never compensation from cutSize |
| Drawing schedule/reconciliation | Legacy nominal component schedule remains reconciled; explicit compatibility comment in drawing types |
| Assembly scoped lists | Nominal size/BOM linkage remains a design reference, not a calculated blank |
| Component drawing planner | Original numerical dimensions retained; printed “Nominal blank” changed to “Nominal geometry” / design geometry |
| Drawing generator | Misleading “Complete cut sizes” / “Full cut sizes” corrected to nominal geometry/component schedule; nominal cutting-list subject corrected |
| PDF/title block | Unverified applied stages and blocked production cutting explicitly identified; original templates retained |
| Drawing settings | Existing nominal parts-list placement retained; accessible label now “Component schedule placement” |
| Dimension solver/planning/trusted adapter | No numerical cutSize fallback; all require explicit current typed stage inputs/results |

This is a controlled terminology migration, not an uncontrolled field rename. Legacy `cuttingList` configuration/property identifiers also remain compatible internal names for the nominal document schedule. No new cutting export format is activated.

## Manufacturing variants and quantity conservation

`partitionAppliedCalculations` uses the 5B complete compatibility signature **and** the existing physical-requirements partition. Compatibility includes material/version, finished/prepared/blank U/V/T, actual physical treatments and effects, independent preparation, effective profile/rule/override pins, faces, grain and permitted rotations. Equal finished sizes or equal blanks alone never establish equivalence.

Missing compatibility or unresolved existing properties isolate the exact occurrence. Current live assignment data deliberately does not invent active-face/reversal or rotation permissions; therefore the reference and illustrative applied project remain conservatively **29 old property variants → 29 applied manufacturing variants**, with **29 physical panels exactly once**. This is an observed result, not a mandated variant count. Complete compatible illustrative contracts test actual grouping; different blanks, equal blanks with different processes, rule versions, grain/face/rotation and resolved/unresolved states test separation.

Compact deterministic variant references retain the full canonical grouping definition. A reference collision with a different definition throws instead of merging. References are not security signatures. Each occurrence's solver binding and consumer references point to the final variant. Source BOM and logical role/group navigation remain separate.

Planning candidates plus excluded occurrences reconcile the same exact demand. The four-drawer applied fixture has four candidate fronts and 25 excluded panels; quantities total 29. Three-/five-drawer fixtures have 23/35 panels and 3/5 candidate fronts. There is no loss or implicit multiplicative quantity.

## Manufacturing drawings and Customer protection

Principal component geometry and all original numerical design measures remain unchanged. Manufacturing maps state when REF geometry is the finished component envelope. Blank dimensions never replace principal geometry. Workshop adds concise stage sizes, process/version, independent edge build-up/preparation summary, material, grain and non-production blockers. Detailed Engineering adds per-edge contributions, raw/finished thickness, rule/profile versions, provenance and exact occurrence/variant/source references, using readable continuation tables when necessary. Custom respects existing selection/output settings.

Accepted 9C.1 front order, carcass/drawer separation, balloon identities, top-right assembly lists and both projection conventions are retained. Manufacturing presentation changes are intentional; global space utilisation and balloon optimisation are still deferred. No tolerance, datum, drilling, routing or BS 8888 conformity is invented.

Actual A3 first-angle counts (Workshop / Detailed / Custom): historical and legacy API **12 / 17 / 16**; live reference with explicitly unresolved applied process context **13 / 18 / 17**; four applied illustrative D fronts **18 / 27 / 18**. The live reference adds a readable manufacturing schedule continuation. Applied scope adds exact component maps, stage/rule details, library references and schedule content. Detailed standalone continuations reflow across the full drawing region, and identical provenance is consolidated. Exact manifests and review evidence are recorded in the validation receipt and evidence README. Counts depend on applied occurrence scope, actual information, paper and package settings. Additional pages are readable schedule/property continuations, not duplicated geometry sheets. Historical 9C.1 fixtures remain intact; the new phase fixture is adopted separately after SVG/PDF review.

Customer code and golden fixtures are untouched. The audit independently compares actual Customer vector entities and decoded PDF page streams against the inherited compiled baseline for CD-001/002/003, A3/A4, colour/monochrome and supplied customer/company/notes metadata. Applied process calculations are not passed into Customer presentation.

## Planning candidates versus trusted cutting items

`PlanningCandidate.kind="calculated-planning-candidate"`, `productionEligible=false`, `manufacturingReady=false`. Each candidate has one exact physical ID, actual quantity, variant, binding/source identity, input fingerprint, initial blank U/V/T, pinned material, raw thickness, required stock, grain, typed rotation/face requirements, physical frame, process/rule pins, calculation status and eligibility/nesting blockers.

Only mathematically valid complete applied blanks with exact material, process, thickness and explicit grain become numeric planning candidates. Partial/blocked inputs go to a structured excluded partition. Planning candidates may still have unresolved stock/rotation/face/machine requirements, which block future placement; they are not solver-ready or production items. Illustrative candidates stay explicitly non-production.

Candidate assembly recomputes and compares the entire current projection, rejecting stale project/source/geometry/material/edge/face/grain/process/version or altered results. It preserves exact face/edge requirements, stock orientation, grain matching and additional manufacturing constraints, and invokes the existing trusted admission assessment. `trustedProductionItems` remains an empty tuple. Nothing can turn a candidate into a trusted item by adding an eligibility-shaped boolean.

The separate trusted contract requires authenticated current approval, applicable evidence, exact scope and revocation verification, alongside compatible stock, material/thickness, grain/face/rotation and complete rules. Company namespaces, local verification records, filenames, URLs, imported assertions and valid arithmetic do not establish that trust. Project parsing continues to reject fabricated process approvals.

Stock sheet U/V, stock thickness, saw kerf, perimeter trimming, guillotine restrictions, cutting sequence and minimum reusable offcuts remain independent stock/machine requirements. No supplier size, stock availability, kerf or trim default is invented; none enters component preparation arithmetic.

## Validation, limitations and Phase 5N.1

Fresh completion: **1,485 automated tests passed** (1,449 baseline + 36 additions), with zero failures, skips or cancellations. Standalone TypeScript, ESLint with zero warnings and production Webpack passed. **82 production Chrome verification groups / 129 captures** passed on build `MhtTy8QyVQ5JpZAr-iKNa`, with zero page, console or network errors and one active WebGL context at every capture. This includes actual first-/third-angle arrangements, applied partial results, process migration/consent/persistence, numeric and pointer inspection, exact linked selection and before/after drawing isolation. Every captured component SVG text item matches the corresponding actual downloaded Workshop/Detailed PDF page. Fifteen representative images and two extracted actual PDF artifacts are retained in the repository; complete collections remain outside it.

Complete-compatible variant grouping is verified deterministically; the live project intentionally cannot claim that compatibility while layout constraints are unknown. Candidate assembly is domain-tested because this phase adds no nester UI. These limits are recorded explicitly rather than claiming unsupported browser coverage.

See [validation receipt](5d5c2-validation.json) and [evidence/regeneration](5d5c2/README.md) for exact reports, build identity, inspected screenshots and actual PDF pages. Browser viewports are 1590×990, 1440×900, 1024×768 and 390 px wide. These are emulated browser viewports, not physical-device or printer testing.

Remaining limits: only the explicit rectangular pre-faced MFC family; no trusted approval infrastructure; no authored stock sheet inventory/machine setup or face/rotation consent; conservative unknown variants; PDF built-in-font restrictions; existing global drawing-space/balloon improvements deferred. Physical manufacturer/print acceptance and licensed standards assessment are separate from software checks.

**Phase 5N.1 can build a planning-only visual nester on this candidate contract after explicit stock and placement constraints are supplied and validated.** This phase implements no packing, optimisation, layouts, CNC, DXF/DWG, drilling, routing, permanent component movement or production cutting exports. Trusted production nesting remains blocked independently of planning development.
