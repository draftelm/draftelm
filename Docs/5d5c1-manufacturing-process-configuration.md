# Phase 5D.5C.1 — Manufacturing process configuration and workflow foundation

30 November 2026. This phase connects reusable process configuration to the existing manufacturer workspace, catalogue, project session and reviewed Apply boundary. It uses the actual Phase 5D.5B solver. It does not activate cutting dimensions in BOM, schedule, drawing or production export fields, and does not implement Sheet Nester. `manufacturingReady=false` and production cutting remains blocked.

The starting tree contained the uncommitted 10B, 5D.5A and 5D.5B work, documentation and `Deliverables/`. No reset, discard, commit or push was performed. The fresh baseline was **1,376 passing automated tests**. [Validation receipt](5d5c1-validation.json) separates this phase's results from inherited reports.

## Actual ownership and integration

| Responsibility | Existing authority / implemented extension |
| --- | --- |
| Finished furniture geometry | `FurnitureProjectSession`, furniture specification and `generateFurniture`; unchanged |
| Exact applied material/edge/face/grain | `PanelManufacturingEditor` and the existing validated `PanelManufacturingDocument`; unchanged numerical/property semantics |
| Reusable products and process definitions | Existing `ManufacturingCatalogue`, with optional `processProfiles`; same namespace, local Save/Load and project file lifecycle |
| Applied process assignments | Optional `manufacturing.process` in the same manufacturing session and project snapshot; no second project store |
| Review/consent | Existing `proposals.ts::assertCurrentReviewedConsent`, also used by the original field command; new typed process review captures process-specific before/after inputs |
| Dimensions | `process/calculations.ts` captures current source-bound inputs; `dimensions/engine.ts::calculateManufacturingDimensions` performs all stage arithmetic |
| Files | Existing `project/projectFile.ts` strict bounded decoder and atomic candidate replacement |
| Process issues | Additional `ProcessIssues` section in the existing dock/full Issues views; existing diagnostics remain visible |
| Viewer and outputs | Existing retained Canvas, BOM/group resolver and drawing engines; no process dimensions substituted into them |

The current **company library is a local namespace**, not an authenticated company account. Entries are held in the active project session, can be saved/merged in browser local storage under the existing catalogue key, and are embedded in explicit project downloads. There is no cloud administration, account, permissions service, supplier verification service or trusted approval resolver. Owner names and IDs do not prove authority.

`ProcessProfileEntry` wraps the existing `ManufacturingProcessProfile`, `DimensionRule`, `RuleSource`, `RuleApproval`, `Requirement` and exact catalogue-reference contracts. It adds readable name/description, the exact board reference and explicit raw thickness. It is a catalogue authoring adapter, not another calculation engine. Canonical rule/profile pins continue to use the 5B fingerprint functions. Optional evidence records participate in profile definition pins.

## Creating, inspecting and reusing profiles

Open **Project tools → Company / project library → Manufacturing process library**. Create a draft using an exact existing Material library version. If there is no board definition, use the existing Material product/reusable-definition tools first. Source-default stock IDs and product names do not automatically establish a material-system classification.

Supply a name, owner namespace, material-system identity, process provenance/revision and an explicit rectangular pre-faced MFC family declaration. Raw thickness and numerical process parameters can remain explicitly missing in a saved unreviewed draft. Identity, source and exact material reference (including catalogue namespace) must be supplied before saving. Declare unchanged pre-faced surfaces when applicable; this declaration is a user assertion, not trusted approval.

For each physical E1–E4 edge, select explicit untreated state or an exact conventional edge-band product. Supply effective build-up, preparation removal and independent applicable parameter domains. **Declare all four edges untreated** explicitly supplies zero effective build-up, but never supplies preparation. **Copy E1 rules to E2–E4** is an explicit reusable editing action; the resulting physical values remain independently inspectable/editable. No numerical process defaults are shipped.

Review the library version before saving it. Library save creates an immutable unreviewed definition and does not apply anything to a component. Inspect opens a read-only version. Edit/Create new version preserves the old entry; Duplicate creates a new stable identity starting at version 1. Every saved draft version is immutable, including incomplete ones.

An unfinished profile form remains mounted when closed and is available through **Resume unfinished profile**. Other profile authoring actions require saving or explicitly discarding that form. As with existing unfinished library forms, it is session-only. Saved versions are retained in project downloads and the existing local catalogue Save/Load.

## Basic and Advanced assignment

The contextual manufacturer inspector has **Configure manufacturing process** for the selected exact occurrence. Basic provides profile/version selection, applicability/status, exact assignment scope, a deterministic preview and the existing Draft → Review → Confirm → Apply sequence. It avoids re-entering four edge rules for every component.

Advanced adds signed U/V/T inspection, E1–E4 effects, exact rule IDs/versions/provenance, diagnostics, explicit scope subsets and permitted per-edge individual project overrides. An override replaces one exact pinned base rule; it cannot add another allowance. Each override needs its own source reference/revision. Missing enabled values remain missing. Unticking an override explicitly proposes its removal; the reviewed comparison shows existing/proposed override counts.

Assignments and profile forms stay separate from existing keyed panel-property drafts. Process Apply, undo and library saves do not clear material/edge/face/grain drafts. Model selection does not expand an existing process draft's targets; a retained individual target is named explicitly when it differs from the inspected occurrence. **Restore applied process values** discards only the process proposal.

## Deterministic assignment precedence and scope

| Level | Stored scope | Resolution |
| --- | --- | --- |
| Reusable library profile | Immutable definition, not a component assignment | Selected explicitly; never automatically becomes the project default |
| Project default | `project:default`, snapshotted exact physical IDs | Lowest assignment priority; Advanced can explicitly narrow a mixed project to supported occurrences |
| Component group/role | Registered existing navigation group/role ID and explicit member subset | Overrides the project default for those IDs |
| Individual exception | One exact occurrence ID | Overrides group and default assignments |

Same-level overlapping groups/roles are rejected, even if a higher-priority individual exception currently masks the ambiguity. Duplicate default/individual scopes and unknown physical IDs are rejected. Application order never resolves a conflict. Shrinking an existing assignment reviews the union of its old and proposed members, explicitly lists removed members and their fallback/unassigned state, and requires consent for that complete affected set. Reapplying the same scope key explicitly replaces that assignment following review; it does not append a competing rule.

Group/default changes preserve existing individual exceptions. Replacing an exception requires a separately reviewed individual assignment. Effective profile/version and assignment source are shown for every reviewed physical occurrence and in applied component process inspection. Scope snapshots never acquire newly generated panels automatically.

When the existing explicit geometry carry-forward action removes physical occurrences, process scope retains only surviving snapshotted IDs. Its original engineering revision remains stale, and construction/dimension results stay unresolved until a new process assignment review. New panels receive no implied default membership. Undo from a different source revision is disabled.

## Reviewed Apply and mathematical previews

The process command captures current engineering revision, applied document fingerprint, configuration fingerprint, complete catalogue fingerprint, project ID, proposal/overrides, exact scope and before/after solver outputs. Apply recomputes the review and invokes the same shared consent comparison as the existing panel field command. Missing consent, altered scope, changed source/applied settings, catalogue edits, profile updates, override edits or another assignment invalidate consent.

Review displays all scoped physical occurrences, existing/proposed profile versions, effective assignment sources, initial-blank comparisons, expandable finished/prepared comparisons, override counts, preserved exceptions, missing requirements and blocking conflicts. Unsupported effects/material pins, thickness contradictions, stale rule pins, invalid numbers, impossible dimensions and conflicting scopes cannot Apply. Incomplete supported configuration can remain applied with unresolved requirements; it does not become a valid cutting blank.

**Draft dimension preview** and **Applied project calculation** are separately labelled. The former uses a proposed configuration with current applied panel inputs, preserving precedence; it never mutates the applied specification. Applied results derive only from the current session's applied assignment. Panel-property drafts are not calculation inputs.

For the sole supported rectangular pre-faced MFC finished-envelope family:

```text
prepared U = finished U − build(E1) − build(E2)
prepared V = finished V − build(E3) − build(E4)
initial U = prepared U + removal(E1) + removal(E2)
initial V = prepared V + removal(E3) + removal(E4)
initial T = prepared T = finished T = compatible explicit raw thickness
```

E1/E2 are `u-min/u-max`, E3/E4 are `v-min/v-max`, with exact encoded occurrence-edge identities. Signed local axes come from `createPanelTopology`, including negative axes; no global dimension sorting or grain inference occurs. These equations remain implemented solely in 5B.

Nominal edging thickness, effective in-plane build-up, strip width/overhang, preparation removal, raw board thickness and finished thickness remain separate concepts. The adapter does not copy nominal edging thickness into build-up. Missing preparation is never zero. Explicit untreated edges require zero build-up and their own preparation rule. Applied face finish must itself explicitly be none; an unknown or applied coating/laminate is not filled from a profile's zero-face declaration.

The displayed dimensions round to 0.001 mm for presentation only. Inputs, intermediate calculations, definition pins and results retain binary64 precision. This is not an engineering tolerance. Non-production status is persistent. No face/reversal/stock-layout rotation defaults were added; those future compatibility requirements can remain unresolved even when arithmetic is complete.

## Immutable versions, pins and migration

An assignment embeds its exact catalogue namespace, immutable profile-entry snapshot and fingerprint. The profile holds exact rule identities/versions/fingerprints and material applicability; each edge rule binds its exact product or untreated state. Material and edge pins remain self-contained historical references.

Saving v2 never updates v1 assignments. To migrate, select v2, inspect the changed preview and explicitly review/Apply that exact scope. Existing individual exceptions remain pinned during group migration. New versions retain the old library definition and rule references. Local library merge rejects changed same-version content and retains historical applied process pins when switching/merging catalogues.

Session **Undo process Apply** and **Restore undone process Apply** restore only process configuration snapshots for the same engineering revision. They cover assignments, override changes and profile migrations; applied panel settings, their drafts and exact product pins are preserved. Library form undo/discard is separate. Process undo history and checked consent are not serialized.

## Persistence and older application compatibility

The justified backward-compatible reader strategy follows the existing explicit optional v1 drawing extension precedent:

```ts
manufacturing.catalogue.processProfiles?: ProcessProfileEntry[];
manufacturing.process?: {
  schemaVersion: 1;
  assignments: ProcessAssignment[];
};
```

Existing schema-v1 files with neither field still load without adding either field or inferring a process/family/default. New files retain full saved definitions, exact scope snapshots, product/profile/rule pins, provenance/evidence and permitted individual overrides. The existing top-level `cataloguePins` now also includes product references needed by unused saved process versions and embedded applied snapshots.

**Older applications with the previous strict v1 decoder reject these extension-bearing files as unsupported fields.** They cannot read, strip or silently downgrade the new process data. This is backward-compatible loading in the new reader, not forward compatibility with older binaries. Unknown extension versions and fields still reject. There is no automatic migration or process-free downgrade command.

`projectFile.ts` validates bounded JSON, regenerates source geometry, validates the existing panel document, validates the process library and assignment schemas, rejects duplicate/overlapping scopes and conflicting immutable product/profile versions, then creates a candidate. Only the existing explicit project replacement action installs it. Invalid files leave current work intact.

No derived dimensions are serialized as geometry or authoritative results. Loaded inputs recalculate through the current solver. No review consent, eligibility flag or trusted approval token is accepted in the new extension. Loaded `authorised` process/rule assertions, injected cutting results, fabricated eligibility, extra override approval fields and modified fingerprints reject before replacement.

Existing optional **panel** draft recovery remains unchanged and is verified through process Apply and Save/Open. Unfinished process assignment/profile forms are deliberately session-only, like the existing unfinished reusable-library forms, and the UI/save options explicitly say so. They are retained on dialog/navigation close but are excluded from project downloads, including the panel-draft recovery option. New/Open resets them and undo/review state, following existing project replacement semantics.

## Approval trust boundary and invalidation

Profile/source/evidence fields distinguish supplier product properties, company-defined settings, manufacturer-supplied evidence, illustrative inputs, unverified user-entered values and project overrides. They record supplied information only. A filename, URL, nonempty evidence list, owner string or checkbox cannot establish trusted production approval.

The new profile decoder accepts only the builder's `unreviewed`/`illustrative` approval structures. It cannot mint `authorised` profiles/rules from locally edited data. Existing catalogue supplied-verification records also remain unauthenticated assertions. The solver emits `calculated-unverified`, `illustrative` or blocked/partial results; cutting eligibility remains blocked and project release stays `not-released`.

`process/approval.ts::TrustedProcessApprovalResolver` defines the future boundary: authenticated authority and scoped evidence, exact current binding and input/result fingerprints, profile/effective rule pins and evidence revisions; current revocation/evidence epochs, expiry and a verifiable signed assertion; and verification of currentness before use. No implementation or production approval setter is installed. `assessNestingEligibility` still recomputes and refuses to construct a trusted production item.

Material/product/edge-treatment changes, effective build-up/preparation changes, overrides, profile/rule versions, source/evidence revisions, geometry/frame changes and applicable construction changes alter current inputs and fingerprints or block applicability. Old consent/results cannot carry forward. Complete current applied inputs are captured afresh rather than trusting a cached result. New profile/evidence revisions require explicit migration; an old pin is not automatically substituted.

External source-currentness and approval revocation cannot be observed without the missing trusted service. All local calculations are already ineligible, so no revocable production authorisation is carried by a file. Future verified states must bind and recheck the resolver's evidence/revocation epochs; static file assertions are insufficient.

## Issues and legacy dimension wording

Process requirements are added to the existing Issues dock and full inspection without replacing prior manufacturing/engineering categories. Missing profiles are actionable for exact physical IDs. Assigned-process diagnostics expose missing parameters, incompatible pins/thickness, unsupported effects and stale construction inputs. Repeated rule-approval messages are represented once by the persistent trusted-approval blocker. Navigation rechecks a proof over current engineering, applied records and process configuration before selecting the affected occurrence/opening its assignment; physical-edge paths open the appropriate Advanced override control. Immutable library rules can be corrected through a new profile version or explicit individual override, followed by review.

| Live interface correction | Status |
| --- | --- |
| `FurnitureBOM.tsx` “Cut size (mm)” | “Nominal geometry (mm)” |
| `UnifiedInspector`, `UnifiedInspectionDock`, `FullInspection`, `ManufacturingSchedule` blank/size descriptions | Nominal geometry wording; same numbers, grouping and ten business fields |
| `DrawingSettings.tsx` visible Cutting list/placement labels | Nominal parts list/placement; internal compatibility keys and accessible placement identifier retained |
| `DrawingPanel.tsx` live status/coverage wording | Nominal groups/geometry, explicitly without manufacturing allowances |

Existing `BOMLine.cutSize` remains nominal size-sorted geometry. Its internal name/data and consumers are retained. New process calculations never use it as cutting authority. Accepted drawing vector/PDF content and golden fixtures are unchanged.

Printed/exported legacy “cutting list”, “cut sizes” and “nominal blank dimensions” messages remain in `src/drawings/generate.ts` (package exclusions, GA parts-list annotation, CL headings and CP annotations). `layout.ts` already labels its table “Nominal L x W x T”; its nominal row formatting and `reconcile.ts`, `assemblyAnnotations.ts`, `manufacturingAnnotations.ts`, drawing types/metadata and `informationPolicy.ts` remain related consumers/meaning guards for the next stage-field integration. `src/manufacturing/schedule.ts` retains the existing printed ten-field nominal projection and unspecified finished-size field. These are the precise output integration locations for 5D.5C.2; this phase changes only live interface terminology, not accepted printed outputs. The new process preview is the place to inspect separate stages in this phase.

## Verification and representative evidence

Fresh baseline: **1,376 tests passed**. Final automated suite: **1,449 passed, zero failures/skips**, including **73 new process tests**. TypeScript, lint and production Webpack results, build ID, fresh Chrome groups/error counts and source integrity are recorded in [5d5c1-validation.json](5d5c1-validation.json). Fresh production Chrome verification passed **60 check groups** (24 process workflow, 20 dragging/cancellation, 13 numeric/output and three focused visual groups), with **82 captures**, one active retained WebGL context per capture and zero page/console/network errors. Every report uses production build `oKNLOi-DdM_2B7m1n9sf6`. Ten inspected screenshots are retained in Git; the full capture collections stay temporary.

The new tests exercise draft creation/incomplete version persistence, strict schemas, exact physical arithmetic/missing versus zero, applicability and unsupported families, per-edge domains/overrides, all assignment priorities, overlap conflicts, preserved exceptions, current reviewed consent, immutable migrations, evidence/source invalidation, malicious approval/result injection, legacy/new files, atomic rejection, recalculation and process-only undo snapshots. Existing full-suite cases preserve source geometry, quantities, active grouping, source bindings, project recovery and accepted drawings.

`check-manufacturing-processes.mjs` authors profiles through actual production Chrome controls, using invented unverified input material proposals. It exercises Basic/Advanced assignments, group exceptions, exact project subsets, stale scope consent, v2 migration, explicit override removal/undo, unrelated panel draft recovery, local library Save/Load, actual downloads/Open, malformed approval files, issue navigation and responsive layouts at **1590×990, 1440×900, 1024×768 and 390×844**. Numeric and draggable inspection regressions use the existing production Chrome scripts. No hidden application mutation API replaces the UI workflow.

`verify-process-output-isolation.mjs` compares an independently compiled inherited baseline with the current domain: full source/applied/topology/BOM/variant/measurement snapshots, all 16 Custom / 12 Workshop / 17 Detailed Manufacturing vector primitive records and decoded PDF streams, plus the three Customer sheet entity sets/PDF. Reference invariants remain **29 physical panels, 87 nominal measurements and 26 core functional relationships**. No golden fixture is rewritten. Integrity checks retain all 2,728 initial files: 2,708 unchanged and 20 intentional existing-file updates, with no missing files. Original tests/fixtures, furniture/drawing engines and historical image/PDF evidence are unchanged.

Concise screenshots and browser receipts are indexed in [the evidence directory](5d5c1/README.md). Full temporary browser captures/logs remain outside Git; historical tracked evidence is retained. Screens are inspected for clear status/terms, wrapping, scope, model retention and mobile scrolling. Mobile is Chrome viewport emulation, not physical-device or manufacturer acceptance.

## Remaining limits and 5D.5C.2 handoff

Only the explicitly declared rectangular pre-faced MFC finished-envelope sequence is supported. Painted MDF, veneer, applied face laminates, curved blanks, thickness-changing operations, solid timber and unsupported lipping/sequences remain unresolved or rejected. No CNC, DXF/DWG, drilling/routing, machining, permanent positioning, stock defaults or nesting is introduced. Unverified hardware remains excluded from approved purchasing.

5D.5C.2 can consume the current applied input adapter and immutable process/rule references to add finished/prepared/initial-cutting partitions, manufacturing variant refinement, BOM/schedule and Workshop/Detailed drawing integration, explicit cutting-eligibility presentation and trusted nester input assembly. It must deliberately migrate printed legacy terminology/fixtures, preserve exact physical traceability and require explicit face/reversal/rotation/stock-layout constraints. It must not treat complete arithmetic, local profiles or file verification strings as production approval. Real authenticated evidence/authority/currentness/revocation infrastructure remains a separate prerequisite for eligible cutting and nesting.
