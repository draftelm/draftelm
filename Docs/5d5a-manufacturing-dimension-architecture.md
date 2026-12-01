# Phase 5D.5A — Manufacturing dimension architecture

30 November 2026. Architecture, inactive typed preflight and explicitly non-production arithmetic fixtures. No production cutting calculation, UI/output change, geometry compensation, nester, approval, release, commit or push.

## Audited baseline and authority

Actual HEAD is `32c09eb236f4131c943839f8cf1a9b273f66298f`. The inherited working tree contains the uncommitted 5UX.10B files and `Deliverables/`; they were recorded before work and preserved. Fresh starting suite: **1,245 passed**, zero failures/skips. The earlier 74 Chrome groups are historical 10B evidence, not this phase's newly run result. Final verification appears below.

Read the requested 10B, 9C.1, preservation, roadmap, nesting, drawing-product, standards, project-file and schedule documents. The actual 5D.3 implementation record is [Simplified manufacturing workflow](simplified-manufacturing-workflow.md); 5D.4 is [Manufacturing libraries and drawing integration](manufacturing-libraries-drawing-integration.md). Their earlier persistence/UI descriptions are superseded where current schema-v1 and workspace implementations differ.

`furniture/engine.ts` and `layout.ts` generate nominal rectangular physical solids from source stock thickness, construction joints, clearances, overlays and gaps. Assembly validation checks their nominal fit/contact. There is no applied edging, coating, pre-milling, machining or blank allowance in that geometry. **These are construction reference envelopes. The code does not establish a manufacturing finished-envelope or prepared-substrate convention.** Their rectangular stock representation is insufficient to choose either convention. Preserve that unresolved status for legacy and present projects; do not modify source solids or reinterpret existing values.

`furniture/bom.ts` names its size `cutSize`, but takes max/min of the two nominal non-thickness spans and the source thickness. Its comment about interchangeable blanks is bounded by this nominal grouping algorithm. It is not cutting authority. `drawings/planning/componentDimensions.ts` independently measures source extents, assigns largest-first display length/width and explicitly records `meaning: nominal-rectangular-blank`, unspecified tolerance and unassessed manufacturing datum. Manufacturing topology instead retains physical U/V/T. The drawing's local display frame must not replace the applied signed manufacturing frame.

## Representative physical trace

Reference: demo 900 × 850 × 500 carcass, four drawers. All numbers below are nominal millimetres. B1 etc. denote actual `bom-1` etc.; BOM quantities cover all members, each physical occurrence has quantity one. Drawer rows use drawer 1; symmetric rows remain independent IDs.

| Exact occurrence | Geometry X × Y × Z | Manufacturing U,V,T axes | U × V × T | BOM / total quantity | BOM displayed L × W × T |
| --- | --- | --- | --- | --- | --- |
| `chest/drawer-1/front` decorative | 896 × 209.25 × 18 | X,Y,Z | 896 × 209.25 × 18 | B9 / 4 | 896 × 209.25 × 18 |
| `chest/carcass/left` (right analogous) | 18 × 814 × 500 | Y,Z,X | 814 × 500 × 18 | B2 / 2 | 814 × 500 × 18 |
| `chest/carcass/top` and `/base` | 900 × 18 × 500 | X,Z,Y | 900 × 500 × 18 | B1 / 2 | 900 × 500 × 18 |
| `chest/carcass/back` | 864 × 814 × 6 | X,Y,Z | 864 × 814 × 6 | B3 / 1 | 864 × 814 × 6 |
| `chest/drawer-1/box-front` and `/rear` | 814.6 × 124 × 12 | X,Y,Z | 814.6 × 124 × 12 | B8 / 8 | 814.6 × 124 × 12 |
| `chest/drawer-1/left` (right analogous) | 12 × 124 × 400 | Y,Z,X | **124 × 400 × 12** | B7 / 8 | **400 × 124 × 12** |
| `chest/drawer-1/bottom` | 838.6 × 6 × 400 | X,Z,Y | 838.6 × 400 × 6 | B6 / 4 | 838.6 × 400 × 6 |

Construction evidence: full-width top/base; side height = height−2×carcass thickness; back = opening less explicit edge clearance, square-cut inset with surface brackets; box width = opening−2×illustrative runner side clearance; front/rear between sides; bottom under box; decorative front from overlay/gap grid. Decorative front occupies Z −18…0, box front 0…12 and rear 388…400. This is represented nominal contact, not proof of a finished edging process.

For every representative, `createPanelManufacturingDocument` binds exact component/assembly/source/orientation snapshots, provisionally selects its engineering material ID (`demo-sheet` or `demo-plywood`), and leaves grain, stock orientation, faces, finishes and four edge treatments unassigned. No real product catalogue is supplied on initial load. `resolvePanelManufacturing` creates an occurrence-isolated unresolved variant. `createManufacturingSchedule` retains that exact BOM/variant/occurrence, nominal sorted size and **Finished dimensions: Not specified**. The component drawing measurement plan retains three exact geometry-axis measurements per occurrence (29 × 3 = 87), resolved to its CP group and schedule link; no cutting stage exists. Both internal front and rear, both top and base and both side occurrences retain separate identities even where nominal rows share quantities.

Applied non-default specifications follow the same path with captured catalogue references and property verification states; pending drafts never supply engineering dimensions. Reviewed Apply owns exact targets, field masks, consent and invalidation; this phase adds no alternate setter or automatic conversion.

## Existing data and missing engineering inputs

| Inventory | Actual available information | Boundary / missing information |
| --- | --- | --- |
| Source | Stable physical IDs, assemblies, mm extents, stock material IDs/thickness, recipe revision, nominal BOM/contact checks | No manufacturing convention, thickness tolerance, process allowance or approval |
| Panel properties | Signed orientation, physical faces/edges; grain/sense, matching, stock reversal, material/grade/codes, finish/process references; unassigned/provisional/supplied verification | Verification is consistency of supplied evidence, not authenticated authority |
| Material catalogue | Optional nominal stock thickness, grade, appearance, stock orientation, separate manufacturer/supplier codes and product metadata | No actual available sheet inventory, measured thickness, material preparation or approved material-system rules |
| Edge catalogue | Treatment kind, optional nominal thickness/material/specification/appearance, process reference and notes | No effective applied build-up, roll/strip width, thickness overhang, pre-milling, removal sequence or dimensional effect model |
| Finish catalogue | Specification, appearance, process metadata and product identity | No film build, sanding/removal, affected axis or finished-thickness model |
| Versions/library | Immutable project/company namespaced versions, full captured pins, conflicting snapshots rejected | Local owner namespaces are not an authenticated company policy service; process profiles do not yet exist |
| Diagnostics/files | Source/property evidence binding, unresolved/provisional diagnostics; strict schema-v1 import, catalogue and pin validation | No process/rule persistence, approval resolver or cutting eligibility authority |

Verified **implementation facts** are geometry/identity/reconciliation/mapping and supplied-record consistency. There are **no verified production process values** in the default reference. Synthetic tests, demo source values and a published product specification cannot establish a company's process approval. No supplier information has been invented or fetched. Required evidence must be provided for the actual selected material/product/process; browsing a generic supplier would not establish that applicability.

Obtain actual product revision/grade/thickness basis; effective applied edge build-up under the chosen adhesive/application/trim process; distinction from nominal edge thickness and strip width; explicit pre-milling/removal sequence and datum; blank preparation/trim allowances including deliberate zero; relevant coating/sanding effects; grain/face/reversal constraints; and authorised company approval scope. Identify which facts come from manufacturer publications, company settings and project exceptions separately. Tolerances and inspection policy remain an engineering decision, not an inferred number.

## Physical frame

Manufacturing length is proposed as **U**, width **V**, thickness **T**, irrespective of relative spans. Default U/V are the remaining X,Y,Z axes in source axis order, all positive; supplied orientation can exchange face axes and reverse signs. Source geometry remains axis-aligned; signed permutations cover the existing topology, not arbitrary angled geometry.

| Physical key | Surface | Edge run | Opposing pair / affected span |
| --- | --- | --- | --- |
| E1 = u-min | U=0 | V | E1 + E2 → U |
| E2 = u-max | U=U-size | V | E1 + E2 → U |
| E3 = v-min | V=0 | U | E3 + E4 → V |
| E4 = v-max | V=V-size | U | E3 + E4 → V |
| Face A | T=0, outward −normal | U/V plane | Relevant finish may affect T |
| Face B | T=T-size, outward +normal | U/V plane | Relevant finish may affect T |

An edge affects the span **normal to** its run. A 400 mm edge running V is not evidence it modifies V. Longitudinal grain = U, transverse = V, with explicit sense; neither is inferred from largest span. Stock-axis constraints are independent from visual grain and matching registration. `panelFaceView` flips/mirrors screen sides for A/B and quarter turns; it does not rename physical edges or change requirements. Signed orientations keep encoded occurrence IDs and move the origin to the appropriate source corner. A genuine changed physical orientation must retain/review its snapshot binding; a view flip or temporary world XYZ inspection offset is not a manufacturing orientation edit.

In the default positive frames, decorative fronts, back and internal front/rear have E1/E2 at X-min/max and E3/E4 at Y-min/max. Carcass and drawer sides have E1/E2 at Y-min/max (height) and E3/E4 at Z-min/max (depth). Top/base and drawer bottoms have E1/E2 at X-min/max and E3/E4 at Z-min/max. These are source-axis locations, independent of camera or screen-side labels; signed orientation changes require the exact frame rather than these default shortcuts.

## Architecture and integration boundary

See [typed rule/calculation contract](manufacturing-dimension-rule-contract.md) and [engineering decisions](manufacturing-dimension-engineering-decisions.md). `src/manufacturing/dimensions/contracts.ts` and `validation.ts` are deliberately absent from the public manufacturing barrel and all application imports. The preflight has no numeric stage calculator, persistence reader or approval resolver. It always returns production eligibility blocked and readiness false. Tests alone implement one explicit illustrative arithmetic family; no production defaults or catalogue entries are registered.

Future pipeline: capture current applied occurrence → resolve exact products and pinned company process → establish convention and operation semantics → validate applicability/conflicts/evidence → calculate unrounded stages/contributions → verify against authorised source → assess scoped cutting eligibility. Project release stays separate. Revalidate captured revision, pins and authority at every handoff/export; recompute rather than trusting cached derived dimensions.

Existing variants include nominal local size, material/pin meaning, stock/grain/matching, faces/finishes, edges and other requirements; provisional/unknown data isolate occurrences. Stock-blank groups use material, nominal stock dimensions and direction constraints and deliberately omit finished edge/face effects. Neither is a verified cut group. Future dimension identity must additionally bind convention, profile/rule versions, effective build-ups, allowances, blank size and dimensional constraints. Two panels may share a verified cutting blank while retaining distinct finished variants. Different rules/processes remain separate unless explicit reviewed equivalence establishes otherwise. Preserve current IDs; add a versioned derived dimension/blank partition with a deliberate migration strategy, rather than changing today's grouping here.

## Persistence and future workflow

Schema-v1 remains unchanged. Old files carry no convention/profile and remain nominal/unresolved; opening them must not select a default process. A future schema or explicit versioned validated extension must define profile snapshots/pins, approved override scope, immutable version conflicts, source references, legacy import and unknown-field handling before any persistent fields are active. Save authoring inputs and review evidence, not derived dimensions as source authority. Cache keys bind source/engineering revision, applied snapshot, physical frame, product/profile/rule versions, overrides, evidence/revocation and calculator version. A new available catalogue version does not silently replace an old valid pin; a mismatched/revoked pin or changed input makes results historic and invalidates eligibility/review. Recalculation does not restore approval automatically.

Basic future inspector: **Finished size: Not established**, **Cutting size: Not eligible**, named process or **Not selected**, and concise requirements with exact-panel actions. Once established, show clearly named stages and scope/status. Advanced inspects per-edge compensation, separate operation allowances, source/version, approved overrides and validation. Reuse the existing professional workspace, drafts, review/Apply and issue navigation. No new full-screen application, general redesign or implicit production approval.

| Future surface | Dimension integration policy |
| --- | --- |
| Component inspector | Nominal and established finished/blank with distinct labels/status; exact occurrence and profile |
| BOM / Schedule | Preserve nominal source rows/quantities; future separate finished/substrate/initial-cut fields and dimension partition IDs |
| Workshop Drawings | Concise eligible sizes and blockers/profile; retain accepted nominal assembly dimensions |
| Detailed Engineering / component drawings | Explicit dimension stage, physical edge/axis, contribution/source references and calculation revision; do not reuse nominal measurement IDs for new semantics |
| Exports | Separate Nominal design, Required finished, Prepared substrate, Initial cutting size; mm/status on every relevant field; missing shown as unresolved |
| Manufacturing issues | Reuse exact occurrence/source/applied proof; actions focus relevant edge/face/process without mutating a checked proposal |

These output changes are designs only. Customer and accepted 9C.1 Manufacturing drawings, BOM and all golden fixtures remain untouched. Future 5N.1 consumes only revalidated cutting blanks with exact occurrence/variant/stock/grain/face/revision/process proof; saw kerf and sheet trims belong to job settings, never to component deductions. See [nester handoff](sheet-nester-architecture.md#phase-5d5a-trusted-dimension-handoff).

## Verification and evidence policy

Essential new fixtures are TypeScript, explicitly artificial and isolated under tests. No historical tests, golden files or tracked evidence are deleted. Targeted reads and reuse of existing browser harnesses limit repeat scanning; fresh exhaustive artifacts remain at `/private/tmp/draftelm-5d5a/`, with a concise receipt linked here after completion. Illustrative arithmetic tests validate only the assumptions stated in their fixture; they are not production calculation validation.

## Final verification receipt

[Concise machine receipt](5d5a-validation.json). **1,282 tests passed** (1,245 fresh baseline + 37 new), zero failures/skips. Standalone TypeScript, ESLint with no warnings and the production Webpack build pass. Completed production build: `VR7LhwaiYAt_T3LnHnXZ2`; Chrome version is recorded per harness in the receipt.

| Production Chrome scope | Passing groups | Local captures |
| --- | ---: | ---: |
| Actual XYZ pointer movement, cancellation/camera/lifecycle | 20 | 28 |
| Numeric inspection, responsive/session/Save/Open, linked BOM/drawings and complete output isolation | 13 | 32 |
| Preserved inspector, draft/consent/Apply/pins/Undo, BOM/Schedule, Customer and accepted Manufacturing drawings | 35 | 125 |
| **Total fresh groups** | **68** | **185** |

All three receipts report zero page, console and network errors and one active WebGL context per capture. Responsive/numeric and preserved drawing/inspector checks cover 1590, 1440, 1024 and 390 px; phone checks are emulation, not physical-device validation. The fresh pointer scope is desktop lifecycle verification, not a new touch-input implementation.

Before/after numeric displacement, all 16 Custom / 12 Workshop / 17 Detailed Manufacturing SVGs and decoded PDF streams, plus Customer SVG/PDF content, match. The accepted Manufacturing harness also compares all sixteen actual Custom SVG line/text sets with the same-capture vector PDF, physical sizes and absence of raster images. Existing automated golden regressions pass unchanged. No new production cutting calculation has been validated: the 37 added tests cover inactive contracts, diagnostics and labelled illustrative arithmetic only.

All **193 inherited 10B frozen application/build inputs** match their original hashes. Of **2,701 initially tracked files**, **2,698 retain exact starting bytes**; the only three changed existing files are this task's requested roadmap, preservation matrix and nesting architecture. No existing file is missing, including the complete historical evidence and feature ledgers. New domain contracts are isolated from live imports. Source geometry/BOM/grouping, project schema, drawing engines and golden fixtures remain unchanged. Fresh domain trace confirms 29 panels, 87 nominal measurements and 26 resolved core relationships (within 46 total requests / 43 distinct functional measurements). Manufacturing readiness stays false and unverified hardware purchasing remains excluded. No commit or push occurred.

Reproduction uses existing installed tools, without new dependencies:

```sh
npm test
npm run lint
npm run build -- --webpack
npx tsc --noEmit
npx tsc --project tests/tsconfig.json --outDir /private/tmp/draftelm-5d5a/compiled
# Set DRAFTELM_PLAYWRIGHT_MODULE to the installed @playwright/test package.
# The local run used /private/tmp/draftelm-9c-tools/node_modules/@playwright/test.
DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5a/compiled DRAFTELM_DRAG_SCOPE=drag DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5a/browser-pointer node scripts/check-draggable-inspection.mjs
DRAFTELM_COMPILED_ROOT=/private/tmp/draftelm-5d5a/compiled DRAFTELM_MANUAL_SCOPE=all DRAFTELM_UX_ARTIFACTS=/private/tmp/draftelm-5d5a/browser-numeric node scripts/check-manual-inspection.mjs
DRAFTELM_EVIDENCE_ROOT=/private/tmp/draftelm-5d5a/preserved node scripts/check-manufacturing-corrections.mjs
```

Run browser suites after build completion. Current Chrome needs permission to launch outside this environment's filesystem sandbox; the approved local checks use synthetic profiles and completed local build routing. Initial harness setup corrected a stale Playwright installation path and the sandbox launch restriction; no application change was needed. Logs, downloads and captures remain local; only the compact receipt and essential TypeScript fixtures are added to the repository.
