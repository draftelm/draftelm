# Manufacturing dimension engineering decisions — through 5D.5C.2

**Current phase:** [5D.5C.2 applied manufacturing output integration](5d5c2-manufacturing-output-integration.md). The phase section below supersedes earlier output-integration handoffs; production eligibility and release remain blocked.

**5D.5C.1 current implementation:** [Process configuration report](5d5c1-manufacturing-process-configuration.md) supersedes the 5B-only UI/persistence decisions below. The finished-envelope mathematics and narrow family are unchanged.

| ID | Adopted configuration decision | Boundary |
| --- | --- | --- |
| MD13 | Extend the existing catalogue with optional immutable process versions; same manufacturing session owns applied assignments | Company scope remains local namespace metadata, never authenticated company administration |
| MD14 | Individual > registered group/role > exact project-default snapshot; reject overlapping same-level assignments | Group/default migration preserves individual exceptions; no implicit new-panel scope expansion |
| MD15 | Reuse shared reviewed-consent comparison; capture current source, applied document, catalogue, process scope/overrides and actual solver results | Draft/library save never applies a project specification; conflicts block atomic Apply |
| MD16 | Strict optional `catalogue.processProfiles` and `manufacturing.process` v1 extensions, following existing drawing-extension precedent | Old files load unresolved; older strict binaries reject new extension files safely; save inputs/pins, never authoritative derived geometry/results |
| MD17 | Local process/rule records accept only unreviewed/illustrative declarations; define a future trusted resolver with evidence/revocation epochs | No frontend approval setter, production eligibility, release or nester handoff |
| MD18 | Process-only Undo/Restore; retain existing panel drafts and pins; unfinished process forms stay mounted in session | Panel draft recovery remains unchanged; process forms/undo/consent are excluded from downloads and reset on project replacement |
| MD19 | Correct misleading live nominal geometry labels; keep printed accepted outputs/fixtures unchanged | 5D.5C.2 owns dimension partitions, BOM/schedule/drawing integration and deliberate printed terminology migration |


30 November 2026. The product owner explicitly selected **Option B — finished component geometry** for the initial supported rectangular pre-faced MFC family. The [5D.5B implementation](5d5b-manufacturing-dimension-engine.md) extends the existing 5A seam without live workflow activation. This table supersedes the original unresolved convention/sequence decisions for that narrow family only. Actual process values, trusted approval and release remain unestablished.

| ID | Decision / evidence | Status and next owner |
| --- | --- | --- |
| MD01 | **Owner accepted Option B.** Explicit `rectangular-prefaced-mfc-1` convention maps authoritative numerical geometry to intended finished envelope; calculate backwards without changing furniture geometry/contact/gaps. No universal reinterpretation or legacy load migration. | Adopted in isolated solver; 5C must capture the construction convention through reviewed applied inputs and preserve unresolved legacy projects. |
| MD02 | U/V/T use authoritative signed physical topology; E1/E2 affect U, E3/E4 affect V. No size sort, longest-axis or grain inference. | Adopted and tested across signed frames and all reference panel roles; original nominal display/grouping untouched. |
| MD03 | Effective applied build-up is distinct from nominal edge thickness, roll width, thickness overhang, flush trimming and pre-milling. Current catalogue has nominal thickness and text process references only. | Engineering sources missing. Obtain actual selected product revision and company-process measurements/settings; do not assume a numerical equality. |
| MD04 | Reuse supplier-independent 5A company/project rule/profile contracts. Canonical definition pins, exact material/edge applicability, explicit domains, sequence, sources and assertions. | Pure solver implemented; no company administration or approved real profiles. Actual applicable evidence and authenticated authority resolution remain 5C prerequisites. |
| MD05 | Initial blank → substrate preparation → prepared substrate → applied edging → finished envelope. Independent per-edge removal is added once when calculating backwards; effective build-up is subtracted once. Zero face declarations establish unchanged pre-faced surfaces. | Implemented for the narrow family; duplicate semantic effects, reversed preparation order, kerf/trim and unsupported sequences block. Other families need separate explicit reviewed semantics. |
| MD06 | Pinned board thickness, explicit raw thickness, finished thickness and geometry T must agree exactly in the unchanged-thickness family; no guessed tolerance or forced equality. | Implemented. Measured/toleranced thickness, coatings, veneer and other face operations require later engineering decisions/families. |
| MD07 | mm, binary64 with no intermediate rounding. Display precision independent; future machine increments separately validated. Reconstruction uses 16×EPSILON×max(abs(a),abs(b)), a computational check only. Finite positive stages and explicit nonnegative rule domains required. | Implemented/tested including overflow/cancellation; no manufacturing tolerance introduced. |
| MD08 | Source-verified calculation, scoped cutting eligibility and project release are separate. Local asserted reviewer identifiers and catalogue verification are not authenticated authority. `manufacturingReady=false`. | Boundary adopted; authority/evidence/revocation resolver must be designed before any production eligibility. |
| MD09 | Versioned `dimension-compatibility-1` includes material/version, local/stage sizes, edge effects, profile/effective rule/override pins, face, grain and rotation constraints. Equal cutting dimensions do not imply interchangeability. | Derived isolated signature implemented/tested; existing live BOM/variant groups unchanged. 5C owns partition and stable ID/workflow integration. |
| MD10 | No active schema-v1 extension. Future validated profile/pin/override persistence requires deliberate version dispatch/migration and old-file fixtures; legacy means unresolved. | Boundary adopted; persistence design before durable 5D.5C workflow. Save source inputs, recompute dimensions; stale result never authoritative. |
| MD11 | Reuse Basic/Advanced professional inspector and reviewed Apply. Separate nominal/finished/prepared/initial-cut labels, exact blockers and source/version disclosures. Preserve accepted nominal drawings and ten-field schedule. | Design only; owner to review concise manufacturer wording and a workshop walkthrough before 5D.5C. |
| MD12 | Future nester admission recomputes current inputs/result and checks exact occurrence binding, compatibility, stock/material/thickness/grain and evidence. Trusted type reserves exact quantities, faces/rotations and rule pins. | Fail-closed pure assessment implemented: no trusted component can be minted without current authority/scope/revocation resolution. 5C/5N.1 must add batch quantity reconciliation and real approved stock/job evidence. |

## Remaining source and integration decisions for Phase 5D.5C

The owner's choice settles construction convention and sequence for the declared family; it does not supply real company process settings. Obtain exact supported board/edge definitions and revisions, effective applied build-up under the chosen installation process, independent preparation allowances including deliberate zero, explicit parameter domains, unchanged face/thickness evidence, stock/grain/face/reversal constraints and competent scope-bound approval. Nominal edge thickness or strip width must not substitute effective build-up. Fixtures A–D are illustrative, not authorisations.

Design current trusted authority/evidence/scope/revocation resolution before source-verified or eligible states. Define validated parsing/persistence/migration for convention/profile/rule pins and overrides, current applied-source adapter through existing review/Apply, deterministic invalidation and recomputation, and derived dimension partition IDs. Review Basic/Advanced and stage-labelled BOM/schedule/drawing/export integration, including a controlled migration of misleading legacy cutSize/blank labels. No derived stage becomes persisted geometry authority. Review stock and batch occurrence/quantity reconciliation before 5N.1. Preserve accepted drawings and schema-v1 compatibility.

Unsupported families remain unresolved: painted MDF, veneer, applied face laminate, changed thickness, solid timber, curves/nonrectangular blanks, lipping and unmodelled machining sequences. Release remains separately unauthorised.

## Staged roadmap and acceptance

| Phase | Outcome | Gate |
| --- | --- | --- |
| **5D.5A — Manufacturing dimension architecture** | Audited semantics, inactive types/preflight, non-production examples, documented unresolved decisions | Preserved historical architecture; no live output changes |
| **5D.5B — Deterministic calculation engine** | Implemented isolated pre-faced MFC staged solver, A–D fixtures, deterministic contributions/pins/invalidation/signature and fail-closed eligibility assessment | [Fresh verification](5d5b-validation.json); illustrative/unverified arithmetic only, no approved production defaults |
| **5D.5C — Manufacturing workflow integration** | Reviewed Apply/profile workflow, persistence/migration, dimension partitions, separately labelled inspector/BOM/schedule/drawing fields, scoped eligibility | Tested 5B semantics; MD09–11 review; project release remains separate |
| **5N.1 — Visual Sheet Nester** | Trusted-cut admission and exact stock/job constraints before layout solver/output | 5B/5C and applicable approved cutting/stock/process evidence; no nominal-size fallback |

5B completion settles only the explicitly bounded convention, sequence and arithmetic contracts above. It does not establish actual company process values or authenticated approvals. Licensed drawing standards assessment, machining/hardware engineering, materials purchasing and authenticated project release remain independent gates. No user approval or supplier authority is created by these documents or fixtures.


## Phase 5D.5C.2 adopted output decisions

| ID | Decision | Boundary |
| --- | --- | --- |
| MD19 | Shared detached applied projection of the existing solver, exact physical occurrence, full source/process identity | Drafts stay isolated; no persisted derived geometry, cache across projects or duplicated arithmetic |
| MD20 | Existing Size tab, compact BOM disclosure and existing schedule gain explicit physical U/V/T stages | Nominal L/W/T remains a legacy display; no authorised cut-size claim |
| MD21 | Complete compatibility signature plus existing physical requirements partitions manufacturing variants | Incomplete/unresolved occurrences remain separate; exact quantity conservation checked |
| MD22 | Intentional Manufacturing terminology, stage notes and readable detailed continuations | Original geometry/measurements/accepted assembly corrections and Customer output protected; historical fixtures retained |
| MD23 | Separate calculated planning candidate assembly and trusted production admission | Valid arithmetic may support non-production planning; missing stock/layout/machine requirements remain blockers; authenticated approval/revocation still absent |

[Phase report](5d5c2-manufacturing-output-integration.md) supersedes earlier “no live output changes” statements for this explicitly authorised integration phase. Earlier requirements for genuine production evidence and `manufacturingReady=false` remain.
