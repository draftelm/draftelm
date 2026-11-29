# Drawing standard register and verification plan

Phase 5UX.8B · 28 November 2026 · original assessment register, not a reproduction of a standard.

**No BS 8888 conformity is claimed. No normative technical requirement was verified from an authorised full standard during this audit.** Public catalogue metadata is edition evidence only. Current application defaults are candidate company conventions until assessed.

## Sources and rights boundary

| Source ID | Source / access basis | What this audit verified | What it did not verify |
| --- | --- | --- | --- |
| S01 | Owner reports possession of BS 8888:2020 | User-supplied ownership statement | No copy was provided/read; licence scope, clauses, tables, figures and implementation rights were not inspected |
| S02 | [BSI Knowledge: BS 8888:2025](https://knowledge.bsigroup.com/products/technical-product-specification-and-documentation), public catalogue, accessed 28 November 2026 | Catalogue identifies the 2025 edition as current and published 30 October 2025; title concerns product specification/documentation | No normative drawing convention or downstream referenced-standard requirement |
| S03 | [BSI Knowledge: BS 8888:2020](https://knowledge.bsigroup.com/products/technical-product-documentation-and-specification-2), public catalogue, accessed 28 November 2026 | Catalogue marks the 2020 edition withdrawn, with withdrawal dated 30 October 2025 | No clause-level 2020→2025 change assessment |
| S04 | [BSI intellectual property notice](https://standardsdevelopment.bsigroup.com/home/IntellectualProperty), public publisher search extract | BSI identifies its published content as protected and directs reproduction/licensing enquiries to its licensing team | This is not a licence grant or a legal opinion about a particular implementation. Direct page open encountered a redirect loop; do not treat it as a purchased licence |
| S05 | Repository source and reference drawings at `0af93f1` | Current implementation and its explicit preliminary/unverified flags | Source comments and internal tests are not standards verification |

Only concise metadata is recorded here; public marketing summaries do not establish technical requirements. The owner may use the held 2020 copy as permitted by its licence for historical assessment, but it must not be treated as evidence for current 2025 requirements without a reviewed edition comparison. The 2025 edition and its applicable referenced documents need appropriate authorised access before technical verification.

Do not download unauthorised copies. Do not add any original standards PDF, scans, screenshots, protected text, tables or illustrations to this repository, GitHub, generated fixtures or public documentation. Do not paste protected material into source or AI/tool prompts merely because an owner has a reading licence. Verify the actual licence permits each user's access and any intended digital use; ask BSI about rights that are unclear. No purchase, licence acceptance, upload or permission enquiry is performed by this phase.

Record non-content licence metadata in a private register: holder, permitted reviewers, edition, access method/location, expiry and permitted use. Keep the standard itself in the authorised private system outside this repository. A private evidence record may cite clause/page identifiers, reviewer/date and a short original applicability decision without copying the protected content. Public code/tests should express original behaviors and synthetic examples, not reproduce standards tables or illustrations.

## Verification status vocabulary

| Status | Meaning |
| --- | --- |
| Metadata verified | Public publisher identification/edition information checked; no technical requirement verified |
| Owner reported | Information supplied by the owner, not independently inspected |
| Candidate convention | Current code/default or design choice; no claim of normative status |
| Pending licensed review | Applicable requirement/reference/edition not yet checked from an authorised source |
| Verified requirement | Future: reviewer with authorised access records precise edition/clause, applicability, original interpretation and evidence |
| Implemented / tested | Future: implementation and synthetic tests match the reviewed requirement in defined scope; does not by itself establish overall conformity |
| Not applicable / deviation | Future: engineering/document-control rationale approved and recorded; never silently omitted |

All technical rows below are **Pending licensed review**; their current behavior is only **Candidate convention**. No register row is presently Verified requirement. Suggested ISO topic families are research leads only: editions, parts, national adoptions and applicability must be identified through the licensed BS 8888:2025 references. They are not a verified normative reference list.

## Assessment register

| ID / area | Current DRAFTELM evidence | Licensed review question / research lead | Proposed original verification exercise | Owner / gate |
| --- | --- | --- | --- | --- |
| DR01 Sheet layout and borders | `drawings/layout.ts`, `composition.ts`; A4–A1 landscape, fitted viewports/border | Applicable sheet arrangement, reserved areas, margins and identifiers; drawing-sheet layout family (e.g. ISO 5457, edition/parts unverified) | Synthetic sheet for each format; measure paper-mm border/view/table collision and exported page dimensions; review print at actual size | Drawing engineer + document control; before changing layout defaults |
| DR02 Title blocks | `layout.ts`, `generate.ts`, profile title/numbering; up to three extra metadata fields | Applicable mandatory fields, meaning/location and identification; document-field family (e.g. ISO 7200, unverified edition) | Original title block with synthetic project/company/number/revision/status; check long-field fit, source binding and distinct approval labels | Document control; before company template adoption |
| DR03 Line types and widths | `style.ts` semantic stroke roles/dashes; common SVG/PDF primitives | Applicable line conventions and hierarchies; ISO 128 family as a research lead | Synthetic outlines/hidden/centre/section/dimension/hatch examples; measure emitted widths/dashes in paper units and compare print legibility at each scale | Drawing engineer; before normative line-style claim |
| DR04 Lettering | `style.ts` text sizes; vector text and PDF font limitations | Applicable lettering/legibility rules; ISO 3098 family research lead; language/font scope | Original multilingual synthetic labels with supported/unsupported characters, dimensions and long notes; verify PDF never silently substitutes engineering values | Drawing engineer + accessibility reviewer; before typography change |
| DR05 Projection conventions | `projections.ts`, profiles; first-/third-angle options | Applicable projection arrangement, identification/symbol use and consistency; ISO 5456 family research lead | Asymmetric synthetic geometry with labelled front/side/plan; check arrangement/direction and any original symbol implementation with licensed-source review | Drawing engineer; before claiming convention verification |
| DR06 Scale | Fitted paper-mm viewports and scale labels; screen zoom independently controlled | Applicable scale designation/selection, differing detail scales and print instructions; ISO 5455 research lead | Known synthetic lengths → vector/PDF lengths at declared scale, multiple-view/detail labels and actual-size print check; screen zoom cannot alter PDF | Drawing engineer; before scale verification |
| DR07 Dimension presentation | `dimensionPlot.ts`, component/GA/functional plans and validation | Applicable units, numerical display, arrows/extensions, reference/repeated dimensions; ISO 129 family research lead | Original synthetic nominal geometry with linked dimensions in multiple views; check precision/rounding does not imply tolerance, duplicate meaning clear, no collisions | Engineering + drawing engineer; before dimension style implementation |
| DR08 Sections and details | Contextual C-C/A-A/detail B, section geometry/plans, hatching | Applicable cutting-plane, section/detail identification, hatch/omission conventions; ISO 128/topic references to be resolved | Original asymmetric section fixture: trace cut geometry, view direction, labels and source-linked repeated dimensions; assess ambiguity/visibility | Engineering + drawing engineer; before section convention claim |
| DR09 Datums | Current geometry references explicitly not manufacturing datums | Applicability of functional datum systems and specification/inspection policy; GPS datum family (e.g. ISO 5459, edition unverified) | Engineering defines original part function/inspection scenario; bind approved datum intent to physical features and invalidate on geometry change | Manufacturing/quality engineer; cannot be solved by a style toggle |
| DR10 Tolerancing policy | Nominal dimensions; no verified manufacturing datum/general tolerance system | Which dimensional/geometrical/general tolerance specifications apply; research applicable GPS framework (e.g. ISO 8015, 1101, 22081 and relevant size-tolerance documents; all editions/applicability unverified) | Engineering-authored synthetic toleranced part and inspection plan; verify source/evidence, units/fit, affected dimensions and stale/revocation behavior | Manufacturing/quality engineer; prerequisite to verified tolerance output |
| DR11 Revision and approval information | Human drawing revision label; engineering revision; applied fingerprint; saved-file revision; preliminary flags | Required identification/revision/approval information and company document-control rules | Synthetic revision history; source edit invalidates current evidence/review; distinguish customer design review from manufacturing release and prevent false stamps | Document control + engineering owner; before approval workflow |

The filenames above are relative to `src/`. Relevant UI settings live in [`DrawingSettings`](../../src/components/drawings/DrawingSettings.tsx), current style candidacy is explicit in [`style.ts`](../../src/drawings/style.ts), and profile validation is in [`profiles.ts`](../../src/drawings/profiles.ts). Current line/text values must not be copied into this register as if their presence in code verifies a standard.

## Requirement verification record (future template)

Use one record per independently assessed requirement:

```text
Requirement ID: DRxx-nnn
Standard / edition / applicable part: pending
Authorised reviewer / access-rights reference: pending
Clause/page reference (no protected content): pending
Applicability and original interpretation: pending
Evidence state: pending licensed review
Implementation symbol/file and recipe version: pending
Synthetic test / print inspection artifact: pending
Known deviation / limitation and approval authority: pending
Reviewer / second check / date: pending
Reverification trigger: edition, relevant engine/style/profile or process change
```

Do not fill reviewer names, clauses or pass results by inference. A numerical value does not become verified because it resembles familiar drafting practice. A known licence and edition are prerequisites; access to a related public summary is insufficient.

## Verification workflow and gates

1. Engineering/document control establishes the intended documentation scope, jurisdiction/customer obligations and accessible licensed sources. Reconfirm edition status at implementation time. Register the owner's 2020 copy and current-edition access separately.
2. A permitted reviewer identifies applicable current requirements and referenced editions, compares relevant 2020/2025 differences and records original decisions. Resolve disagreements before implementation; preserve historical assumptions as such.
3. Implement narrowly scoped original conventions in a separate drawing-engine phase. Link each change to reviewed record IDs. Keep old reference outputs/compatibility fixtures until the deliberate engine change is reviewed.
4. Run semantic vector/PDF checks plus paper measurements and human drawing review using original synthetic furniture/parts. Assess layout and engineering meaning separately; an attractive drawing does not establish a datum/tolerance system.
5. Maintain a gap/deviation register, licensed-source access audit and recheck triggers. Any future conformity claim requires a defined scope and competent completed assessment of all applicable requirements, not just these eleven topic rows.

Acceptance for this documentation phase: public edition facts are distinguished from unverified requirements; all eleven requested topic areas have current evidence, reviewer responsibility and a validation plan; no protected standards artifact is added. Manufacturing readiness and compliance remain unverified/false.

## Phase 5UX.9C implementation assessment — 29 November 2026

The owner explicitly authorised original Manufacturing presentation changes and revised visual regression policy. [Implementation report](../5ux9c-manufacturing-drawing-presentation.md), [internal presentation policy](draftelm-drawing-presentation-policy.md) and [validation checklist](drawing-validation-checklist.md) record that separate implementation scope. Earlier entries describing changes as future gates are historical; they do not assert that this phase verified licensed requirements.

Public BSI catalogue metadata was checked again on 29 November 2026: [BS 8888:2025](https://knowledge.bsigroup.com/products/technical-product-specification-and-documentation) is identified as current, published 30 October 2025; the [2020 catalogue entry](https://knowledge.bsigroup.com/products/technical-product-documentation-and-specification-2) identifies its withdrawal. No authorised full technical standard or referenced-standard edition was accessed or technically verified. No protected PDF, table, illustration or normative text was copied into source/evidence. Public metadata is not conformity evidence.

| Classification | Actual phase status |
| --- | --- |
| Implemented engineering convention | Original physical sheet regions, title block, first-/third-angle layout and independently constructed schematic, semantic strokes, lettering/pitches, numeric display policy, dimension text clearance and balanced schedule partition |
| Internally tested convention | Deterministic region/orientation/identity/precision/collision tests, preserved engineering invariants, common SVG/PDF vectors, actual-font page bounds, production browser and actual PDF review; precise results in the phase report |
| Requirement awaiting licensed verification | DR01–DR11 all remain pending: applicable sheet/frame/reference zones, document fields, line/type/weight rules, lettering, exact symbol proportions, scale, dimension/decimal rules, sections, datums, tolerances and document control |
| Unsupported capability | A0 generation/reference zones, verified cutting/finished dimensions, a complete datum/tolerance specification, new machining, authenticated issue/approval/release; broader font coverage and physical print calibration |

The owner specifically notes the BS 8888:2020 metric decimal-comma convention. The applicable current-edition requirements and references remain **pending licensed verification**. This phase adopts a clearly stated decimal-point **internal display policy**, preserving the application input format and Customer fixtures. It must not be marketed as a verified BS 8888 numerical convention. Computational noise cleanup does not specify a manufacturing tolerance.

Public implementation background for projection placement was consulted in [Autodesk's projection-angle documentation](https://help.autodesk.com/cloudhelp/ENU/FDOC-Core/files/GUID-0DB05CD9-BE99-4E45-9FBD-8B8AF1F297BF.htm); public educational projection-symbol descriptions were also checked. The actual schematic is independently constructed from simple frustum/end-view primitives with original paper proportions. Neither public source verifies licensed normative symbol construction or full drawing conformity.

DR01–DR08 and DR11 now have original implemented/tested candidates in scope; **none** becomes a Verified requirement. DR09/DR10 remain unresolved engineering work. Existing `complianceVerified=false` and `manufacturingReady=false` remain mandatory. Phase 5D.5 still owns verified cutting/finished-size engineering; no arbitrary ISO 2768 class, datum or tolerance requirement has been added.
