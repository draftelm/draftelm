# Manufacturing dimension rule contract — proposal 1, Phase 5D.5C.1

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

**5D.5C.1 superseding workflow update (30 November 2026):** [Process configuration](5d5c1-manufacturing-process-configuration.md) now adapts these same rules into the existing catalogue/session and strict optional schema-v1 extensions. The 5B-only UI/persistence boundary statements below are historical; the equations, physical mapping and fail-closed solver remain current. `ManufacturingProcessProfile.evidence` records typed source references/revisions and participates in canonical definition pins. `RuleSource.kind` also distinguishes unverified user input and manufacturer-supplied evidence. Neither is trusted approval.

`ProcessProfileEntry` retains the full 5A/B profile, exact material reference, readable metadata and explicit raw thickness. The strict decoder reconstructs the single supported declarative rule family and rejects additional operations, altered pins and local `authorised` claims. Assignments pin complete immutable snapshots and resolve individual > group > project, rejecting same-level overlaps. Per-edge project overrides replace exact rules with source-bound unreviewed replacements. The current-input adapter uses source topology/applied records and the actual 5B solver; it never accepts legacy `cutSize` as a cutting blank.

Reviewed Apply uses shared current-consent validation; inputs/results recompute after changes and load. Saved definitions/assignments/overrides are durable, unfinished process forms and consent are session-only. Existing outputs are unchanged. `process/approval.ts` defines the future authenticated evidence/authority/currentness/revocation interface without installing one; eligibility remains blocked. The next output integration phase is **5D.5C.2**.


30 November 2026. The existing [5A contracts](../src/manufacturing/dimensions/contracts.ts) and [typed preflight](../src/manufacturing/dimensions/validation.ts) now support the isolated [5B calculator](../src/manufacturing/dimensions/engine.ts) and [future nester eligibility assessment](../src/manufacturing/dimensions/eligibility.ts). They remain outside the public manufacturing barrel, live outputs and schema-v1. [Full implementation, audit, fixtures and verification](5d5b-manufacturing-dimension-engine.md).

## Explicit convention and family

The product owner selected Option B: **finished component geometry**. Only captured inputs explicitly declaring `rectangular-prefaced-mfc-1`, rectangular geometry, pre-faced MFC and finished-envelope provenance can resolve nominal U/V/T as required finished. Source XYZ extents and thickness axis must agree with the signed physical frame. No geometry compensation, load-time migration or material-name inference occurs. Other conventions/families remain unresolved by this solver. Historical 5A test-only substrate examples do not enable that family.

## Contracts and requirements

`DimensionCalculationInput` retains the 5A exact `DimensionBinding`: project, occurrence, assembly, source BOM, variant, engineering revision, applied specification fingerprint and source snapshot. Inputs remain typed captured applied domain data, never pending forms, viewer transforms or unvalidated file JSON. Existing `Requirement<T>` discriminates known, missing and unresolved; absent values never become zero.

5B extends the same contracts with optional `supportedConstruction`, profile `supportedFamily`, rule `supportedEdge` and parameter `supportedRangeMm`. Optionality preserves existing 5A preflight callers; the calculator requires applicable 5B values. Construction captures convention provenance, source-axis mapping, exact expected effective rule pins and future face/rotation constraints. Every edge rule binds the exact edge product or explicit no treatment. Applied board definition, stock identity and explicit raw/finished/geometry thickness must be compatible. Nominal edge thickness, effective applied build-up, roll width and thickness overhang are distinct properties.

`DimensionRule` retains its pin, source, approval assertion, applicability, operation, from/to stages, physical target, named mm parameter and semantic effect key. `ManufacturingProcessProfile` retains ordered rules, material/convention applicability, owner/source/assertion and incompatible rule pairs. No executable formula strings, supplier-specific registry or parallel architecture is introduced.

## One supported sequence

```text
initial-cutting-blank → substrate-preparation → prepared-substrate
                     → applied-edging → required-finished
```

| Effect | Contract |
| --- | --- |
| Independent per-edge preparation | `pre-milling`, initial→prepared, `material-removal-allowance`, `preparation-removal-mm`, semantic key `preparation:<edge>` |
| Independent per-edge effective edging | `edge-application`, prepared→finished, `outside-effective-build-up`, `effective-build-up-mm`, key `build-up:<edge>` |
| Explicit unchanged pre-faced surface | Zero `surface-finishing`, prepared→finished, `outside-effective-build-up`, `face-build-up-mm`, key `unchanged-face:a/b`, null applied finish and exact face rule pin |

The zero face declarations establish no dimensional operation; they do not support applied coatings, laminate or thickness change. Every edge has exactly one preparation rule and one application rule, including explicit zero/untreated cases. All preparation precedes edging. Changed IDs/effect strings cannot disguise duplicate physical effects. Extra/incorrect parameters, unsupported target/operation/sequence and mutually incompatible rules block. Saw kerf and sheet perimeter trim are machine/job settings, never component effects.

For E1=`u-min`, E2=`u-max`, E3=`v-min`, E4=`v-max`:

```text
prepared U = finished U − build(E1) − build(E2)
prepared V = finished V − build(E3) − build(E4)
initial U = prepared U + removal(E1) + removal(E2)
initial V = prepared V + removal(E3) + removal(E4)
initial T = prepared T = finished T = compatible raw stock T
```

E1/E2 affect U and E3/E4 affect V, normal to each edge's run. Signed source permutations preserve occurrence, face, edge and local grain identity. Do not size-sort or infer grain from U/longest span. Overrides replace one exact base pin with a separately pinned applicable rule and retain current scope/assertion; repeated/stale targets or competing overrides block, never accumulate removal twice.

## Definition pins and validity

`dimensionRuleFingerprint` canonically fingerprints ID/version and complete definition/source/applicability, excluding its fingerprint and approval to avoid circular subjects. `dimensionProfileFingerprint` binds owner/source/applicability/family/order/incompatibilities and each exact rule pin/definition, excluding profile approval. Definitions are recomputed and compared; input expected profile/effective-rule pins are independently compared. Higher available catalogue versions never substitute a pin. Fingerprints establish consistency, not authenticity.

All input values must be finite plain domain JSON. Required dimensions are strictly positive; allowances nonnegative and inside explicit finite applicable rule domains. No engineering domain defaults are installed. Board material pin and stock ID must match. In this bounded sequence, pinned nominal board thickness is the explicit thickness basis; differing raw/finished/geometry thickness blocks rather than being forced into agreement. Supporting measured/toleranced thickness needs a later rule family and engineering policy.

Millimetres, binary64, no intermediate rounding. Display decimal places 0–6 are presentation only. No integer snapping, machine increment or manufacturing tolerance is inferred. Both forward transitions are reconstructed using the computational bound `16 * Number.EPSILON * max(abs(a), abs(b))`. This is solely floating-point consistency, not physical tolerance. Nonpositive/impossible substrate, overflow and unacceptable cancellation block.

The inherited 5A preflight remains a consistency/diagnostic checker, not an authority resolver. Its historical `blocked-architecture-only` return is retained for compatibility; the 5B engine adds canonical definition, complete sequence, physical effect/domain, exact edge applicability, thickness and stage validation. Diagnostics retain code/path/occurrence/message/action and optional rule ID.

## Result and explanation contract

`DimensionCalculationOutput` carries binding, full calculator/input fingerprint, profile `Requirement<VersionPin>`, original nominal geometry, separate finished/prepared/initial-cut requirements, both thickness requirements, per-edge effects/axis, per-axis totals, ordered sequence, contributions, pins/provenance, unresolved requirements and calculation/approval/eligibility/release states. A missing process pin is a requirement, not a fabricated version.

Contributions describe forward stage deltas: −preparation removal, +edge build-up, with from/to, axis, physical edge, effect kind/key, exact rule pin and source. The inverse equations use these effects to calculate sizes. These structured explanations are suitable for later Basic summaries and Advanced evidence inspection; no current UI is changed.

Missing preparation may leave finished/prepared known with initial cut unresolved. Missing profile may leave only an independently established finished envelope. Unknown grain or face/rotation layout constraints can preserve arithmetic while withholding compatibility/eligibility. Unknown face dimensional effect blocks the supported unchanged-thickness sequence. No numeric stage substitutes an unknown with zero.

## Mathematical calculation and authority

5A `RuleSource` and `RuleApproval` remain in use. Manufacturer properties, company settings, project overrides and illustrative records retain their identities. `status: authorised`, an `authorityRef`, populated source text and evidence strings are assertions requiring future current trusted scope/evidence/revocation resolution. They cannot authorise production by themselves.

The engine returns `illustrative` or `calculated-unverified`, never `source-verified`. Illustrative provenance, synthetic material/edge products or illustrative assertions keep results explicitly illustrative. Approval is unverified; cutting eligibility always blocked in 5B; readiness false and project unreleased. No company authorisations, approval service or release UI is fabricated.

The calculator/input fingerprint includes applied source identity/revision, all requirements, signed frame, material/products, process/rules, overrides, source and approval assertions. Current-binding mismatch, pin mismatch or altered definitions block; other relevant changes invalidate old input/result fingerprints. External revocation/currentness needs the future authority resolver and cannot be inferred from static local assertions.

## Compatibility, legacy data and nester admission

`dimension-compatibility-1` includes material identity/version, physical local U/V/T, all stages, effective edge products/build-ups/removal, process/effective rule/override pins, face constraints, grain and permitted rotations. It excludes exact occurrence identity from compatibility while the result keeps full occurrence binding. Identical cuts under different processes can remain different variants. Current BOM/variant grouping is unchanged.

Legacy `BOMLine.cutSize` remains nominal size-sorted data with explicit source documentation. Neither engine nor adapter accepts it as cutting authority. Existing drawing/BOM/schedule labels/fixtures are preserved; 5C must introduce explicit stage fields and migrate misleading labels with review. No derived value enters an existing production field/export.

`assessNestingEligibility` recomputes current captured inputs/binding, compares the entire result and checks complete stage/compatibility status, exact stock/material/thickness/grain/source and illustrative exclusions. It rejects stale or forged eligibility, missing stock and unapproved assertions. It **always returns unresolved** until a trusted approval resolver is separately implemented. `TrustedNestingComponent` reserves occurrence/quantity, compatibility signature, initial cut, material/stock, local grain/rotations/face/frame, profile/rule pins, source binding and eligibility proof; its type cannot confer trust. Future batch admission reconciles every occurrence/quantity exactly once before solve/export. Sheet sizes, kerf/trims and machine sequencing remain separate; no nesting or utilisation exists.

No schema-v1 changes or active persisted profiles/overrides. Phase 5C must define parsing/migration, actual approved process evidence, authority/revocation, current-input/Apply adapter, invalidation/cache policy, dimension partitions and clearly labelled workflow/output integration. Save source inputs and evidence; recompute derived dimensions.


## Phase 5D.5C.2 applied output contract

[Implementation](5d5c2-manufacturing-output-integration.md): `createAppliedManufacturingProjection` captures exact current applied occurrences and uses the existing 5B solver. Detached frozen results distinguish nominal, finished, prepared, initial blank and raw/finished thickness. UI, schedule and Manufacturing Drawings consume these stages; no compensation is implemented in consumers. Source/profile changes recompute; derived stages are not serialized. Unknowns stay structured, never zero. `cutSize` remains legacy sorted nominal geometry only.

Live variants require the complete engine compatibility signature plus compatible existing physical requirements. Unknown face/rotation constraints isolate occurrences. Compact references retain and collision-check full definitions. Planning candidates are explicitly non-production, preserve exact quantities/pins/constraints and may retain placement blockers. Trusted admission remains separate and blocked; `manufacturingReady=false`.
