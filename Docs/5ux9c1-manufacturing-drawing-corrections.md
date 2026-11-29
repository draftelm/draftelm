# Phase 5UX.9C.1 — Manufacturing drawing corrections

29 November 2026. Manufacturing presentation corrections and explicit purpose-specific information policies. No geometry-engine or application-interface redesign, commit, push, manufacturing release or BS 8888 conformity claim.

[Representative before/after gallery](ux-5ux9c1/index.html) · [validation receipt](ux-5ux9c1/validation.json). This phase supersedes the earlier 9C recommendation to proceed directly to manual movement. Product-owner visual acceptance is still required before Phase 5UX.10A.

## Verified starting point

The working tree was clean on `main`, HEAD and local `origin/main` both `4aa4da79953f38e6bb6b0fab957b68b644dcbccf`. This verifies the checked-out checkpoint and local tracking reference; no remote push or history mutation was performed. A fresh baseline run passed **1,167 tests**, with no failures or skips.

The requested nine documents, actual source, historical fixtures, exported PDFs, existing assembly visibility records and composition diagnostics were inspected. Fresh before SVGs, complete Custom PDFs and exact source/applied/measurement/BOM/revision records were generated for reference, explicit first-angle, three drawers (720×740×430), five drawers (1100×1120×620), inset/back-clearance, A4, A2 and A1. Reference Workshop and Detailed packages were exported before editing. Historical `Docs/ux-5ux9c/` and the previous fixtures remain unchanged.

## Drawer-front root cause and correction

The authoritative assembled geometry is correct. In the reference source, the separate decorative front occupies Z = **−18…0 mm**, the internal box front **0…12 mm**, and the rear **388…400 mm**. Z is rearward, so negative Z is outward at the front. The assembled isometric, roles, physical identities, projection and BOM mapping were correct.

The former unconstrained minimum-area exploded packing tried several thickness-axis orders. Its selected reference result displaced `chest/drawer-1/box-front` by **−479.96068011865486 mm** along Z, but `chest/drawer-1/front` by only **−260.60534005932743 mm**. The internal front therefore passed through the decorative front in the presentation scene. Labels 2 and 3 correctly identified those misplaced components; swapping them would have concealed the defect.

The deterministic solver now processes parallel layers from inside outward, preserving their assembled coordinate order on their physical thickness axis. Before clearing projected silhouettes, each outer layer must also clear the already placed inner layer. Convex silhouette SAT still finds the necessary displacement, and the solver still compares physical-axis packings. The decorative front remains outermost, the internal front behind it, rear on positive Z, sides on their correct X sides, and bottom below the box. No reference dimensions, panel IDs, screen positions or authoritative coordinates are substituted. Tests also rename identities, reverse input order and translate the entire world origin.

Exact leaf identities, six per-drawer quantities, representative-to-occurrence maps, BOM links and item labels remain. The assembled DS view uses zero offsets and the unchanged source isometric edges. No underlying engineering discrepancy was found or repaired.

## Carcass separation and the four diagnostics

The four reported reference EA findings were **concealed internal drawer fronts**, one per rigid drawer, rather than four inter-group overlaps. An independent isolated-group visibility check confirms that each is already hidden within its own correctly assembled drawer. They remain explicit diagnostic records with the same four physical occurrence IDs, now classified `intentional-occlusion`; the sheet explains where separated panels can be found. Unexpected concealment still reports `concealed-panel`. This is a distinction based on actual visibility, not a blanket diagnostic suppression.

Root layout now uses projected bounds of the actual exploded carcass and each rigid drawer. Groups keep their physical bottom-to-top Y order and share one translation per drawer. A **14 mm printed annotation envelope** separates the drawer column from the carcass and neighbouring drawers. The solver converts this paper requirement through the actual conventional fit scale, including table reservation, view heading, profile notes and balloon margins, and repeats when the scale changes. It tests cross-group silhouettes as well as carcass-panel overlaps; the former code returned only the carcass solver's pair list.

The 14 mm value is an original paper layout policy, not a furniture clearance or manufacturing tolerance. A bounded solve that cannot provide it retains `insufficient-clearance` diagnostics. A deliberately overfull 12-drawer A4 test demonstrates this limitation. Balloon placement failures remain explicit as before.

For the eight reviewed reference/source/paper cases and the tested three-/four-/five-drawer Workshop/Detailed/Custom configurations, **unresolved unintended assembly visibility/overlap diagnostics are zero**. The reference retains **four intentional occlusions**. Other composition/context diagnostics are reported separately in the receipt; an assembly pass does not erase them.

## Parts-list placement

Assembly lists default to **top-right inside the usable frame**, using fixed readable lettering. GA reserves the table before arranging supporting views, rather than putting it into whichever orthographic slot happens to be empty. Principal isometric, supporting orthographics, heading/dimension/balloon envelopes and title-band clearance are coordinated. First-angle and third-angle still change real named-view placement and retain orthographic alignment.

A corner table is accepted only when it fits one readable fragment and leaves both supporting rows their fixed annotation envelopes. Otherwise the complete list moves to full-width, numbered **AP** continuation sheets. Existing subassembly continuation families remain. No text is reduced to force a corner placement. Top-left is an allowable future family-specific preference, but this implementation needs no such fallback for the reviewed supported layouts.

The reference GA isometric remains **1:10**. Reference orthographics deliberately change **1:10 → 1:20** to make room for the top-right list. Fonts and numerical values remain unchanged. Larger legacy panel-level lists can now require AP sheets on A3; the annotation-enabled panel-only example changes 6 → 7 pages, while the annotation-disabled legacy options output remains 6. A4 reference Custom retains its readable continuation behavior. These are explained presentation consequences, not schema migrations or quantity changes.

## Purpose-specific content

| Information | Workshop | Detailed Engineering |
| --- | --- | --- |
| Shared GA / EA / DS / CS | Assembly identification; practical directions to applied material/edge/grain/face requirements; drawer front-order explanation | Scope and occurrence counts; source rule and limits of panel-layout equivalence; engineering source/relationship context |
| Shared CP nominal definitions | Same dimensions, thickness, quantities and materials; concise applied-requirement guidance | Same dimensions, plus exact physical occurrence IDs and measurement-resolver / unspecified datum and tolerance status |
| Core assembly requirements | New **WR** register prints all 26 required relationships plus the existing front-construction offset/setback references, using measured REF values and applicable assemblies | Existing SC / FC sections and references retain all 26 required relationships and actual source geometry |
| Auxiliary reference measurements | Retained in the bound semantic plan | New **ED** register also prints the 20 existing auxiliary reference relationships; it does not invent inspection dimensions |
| Source diagnostics | Concise unresolved source requirement codes on WR; applied requirements remain in the complete MS schedule | ED prints actual source issue codes, severity, messages, supplied occurrence references and functional-plan diagnostics |
| Applied manufacturing specifications | Compact maps/notes and all ten schedule fields, physical grain/face/edge requirements, referenced catalogue legends | Existing detailed maps/tables, same full schedule and catalogue evidence; exact source-bound variant semantics retained |
| Extra engineering content | No construction-section/detail or unverified hardware duplication | Existing construction sections, functional details and explicitly unverified hardware allowance sheet |
| Audience identity | WORKSHOP printed on named-package sheets | DETAILED ENGINEERING printed on named-package sheets |

`informationPolicy.ts` classifies current source information as overall, component definition, functional assembly, existing construction relationship or reference. Inspection is a reserved category with **no fabricated records**. Equal-value register grouping requires exact numerical equality and matching relationship kind. Every register is reconstructed from the bound source/profile at SVG/PDF validation; changing a value or removing diagnostics invalidates export. Printed WR rows also contribute to core relationship coverage, so Workshop correctly reports 26/26 rather than counting only graphical detail views.

All shared semantic measurements retain their exact IDs and values. Current reference plans contain 26 **required** relationships and 20 already-existing auxiliary relationships; the latter are not an increase to the inventoried 26 core requirements. WR also retains the supported box-bottom/front offset (24 mm in the reference) and front setback rather than relegating necessary construction information to Detailed. WR makes required assembly information available even when Workshop legitimately omits detailed section drawings. Dimensions remain nominal/reference, not verified production sizes.

Drawing counts for the unchanged reference input:

| Package | Checkpoint | Corrected | Reason |
| --- | ---: | ---: | --- |
| Workshop | 11 | **12** | One concise WR assembly relationship register |
| Detailed Engineering | 15 | **17** | Two readable ED source/diagnostic/reference pages; full text retained |
| Reference Custom | 16 | **16** | Literal contents and selected-panel scope preserved |

Existing shared sheet IDs remain stable by kind; WR and ED have their own stable prefixes and deterministic continuations. The bound existing profile ID, printed audience header and complete document/profile binding distinguish purpose-specific editions of a shared logical sheet. No project schema or profile parser fields are added. By-kind numbering remains stable; existing sequential numbering intentionally follows actual page order, including new registers. A package switch never changes the engineering revision or applies a draft. Custom selection retains all previous literal flags and panel-scope capabilities. WR/ED and the named audience annotations belong to the named purpose policy; choosing Custom retains the settings but removes those automatic purpose-only additions. Separate Custom WR/ED switches are not introduced in this phase.

## Preserved engineering and Customer boundaries

Whole source/applied records and exact revision, panel/BOM schedule, GA dimensions, all 87 nominal component measurements, functional request records and purchasing exclusions compare equal before/after in all eight cases. Reference physical panels remain **29**; core relationships **26**. Variant identity, material requirements, edge/face/grain mapping, catalogue pins, reviewed Apply, draft isolation, Undo/Restore, schema-v1 compatibility, Customer settings and one retained WebGL context keep their existing owners. `manufacturingReady=false`, `complianceVerified=false` and zero approved purchasing quantities for unverified hardware remain mandatory.

No file under `src/furniture/`, `src/manufacturing/`, `src/project/`, `src/components/` or `src/drawings/customer/` changes. All 116 inventoried feature definitions/access owners are retained; the existing 9C ledger is preserved. Customer CD-001/002/003, A3/A4, colour/mono, metadata, notes, text branding, selected sheets, persistence and PDF are not redesigned. The original seven Customer fixtures are unchanged.

No tolerances, datums, verified cut dimensions, finished allowances, machining or hardware installation requirements were created. Licensed BS 8888:2025/reference verification, production engineering and manufacturing release remain separate unresolved gates.

## Validation and visual review

Final receipts, actual counts and the concise gallery are recorded under `ux-5ux9c1/`. Full output is local at `/private/tmp/draftelm-9c1-validation/`: before/after SVGs, full PDF packages, exact invariants, manifests, real CoreGraphics PDF renders, browser interactions and logs. Temporary storage can be removed by the operating system; archive it externally if long-term retention of every page is needed. The repository keeps the essential fixture, representative gallery and one combined review PDF, without copying hundreds of screenshots or redundant full packages. `.gitignore` and historical tracked evidence are unchanged.

Regenerate from the current source with the baseline directory retained:

```sh
MANUFACTURING_EVIDENCE_ROOT=/private/tmp/draftelm-9c1-validation node scripts/generate-manufacturing-corrections.mjs
MANUFACTURING_EVIDENCE_ROOT=/private/tmp/draftelm-9c1-validation node scripts/audit-manufacturing-corrections.mjs
MANUFACTURING_EVIDENCE_ROOT=/private/tmp/draftelm-9c1-validation node scripts/render-manufacturing-corrections.mjs
MANUFACTURING_EVIDENCE_ROOT=/private/tmp/draftelm-9c1-validation node scripts/package-manufacturing-corrections.mjs
npm test
npm run build -- --webpack
npx tsc --noEmit
npm run lint
DRAFTELM_EVIDENCE_ROOT=/private/tmp/draftelm-9c1-validation DRAFTELM_PLAYWRIGHT_MODULE=/path/to/@playwright/test node scripts/check-manufacturing-corrections.mjs
```

The browser harness routes the completed production build locally and uses isolated synthetic Chrome profiles. Do not rebuild while it is running. macOS PDF rendering compiles the original `scripts/render-drawing-pdf.swift` when required; another platform can supply `DRAFTELM_PDF_RENDERER` with the same input-PDF/output-directory contract. Full-size 144 dpi pages, not contact thumbnails alone, establish the print review evidence. Controlled API evidence requests the selected front without a session face override; actual Chrome captures retain Face A / 0 degrees. Compare each within its own input context. The browser additionally checks every actual captured SVG line/text record against the same downloaded PDF; no cross-context byte identity is claimed.

To reproduce a fresh **before** state, extract `4aa4da7` into a separate temporary directory with `git archive`, use its drawing sources and dependencies with the evidence harness, and set `MANUFACTURING_STAGE=before` and a new evidence root. Do not generate before evidence from revised drawing sources or overwrite the retained checkpoint. Fixture authoring is explicit (`MANUFACTURING_WRITE_FIXTURES=1`); it is never the default response to failing tests. The new `manufacturing-corrections-v1.json` fixture is separate from the unchanged checkpoint golden.

## Remaining acceptance boundary

The corrected output is for product-owner visual acceptance. Automated and agent PDF review do not replace that review or physical printed/manufacturer acceptance. Large/overfull configurations can retain explicit clearance or balloon diagnostics. The reviewed five-drawer A3 EA selects 1:50 and can look sparse; A4 and some assembled insets also select small conventional scales. ED-002 is a short continuation because the complete diagnostic/reference text does not fit one readable page. These presentation limitations remain for owner review. Actual poor-utilisation findings remain on the three-drawer CS assembled inset, both A4 CS views and the A2 DS assembled inset. Standard-font coverage and long supplied metadata retain their existing limits. Workshop pages remain preliminary requirements documentation, not a released cutting or assembly-process instruction.

Phase 5UX.10A can begin after the owner accepts these corrected Manufacturing drawings. This work does not implement manual XYZ motion or grant manufacturing readiness; the existing movement and Phase 5D.5 engineering contracts still apply.

## Final verification receipt

- **1,195 automated tests passed**, zero failures/cancellations/skips: the actual 1,167 baseline plus **28** correction tests. The last full run includes Workshop register coverage and the explicit-rigid-group diagnostic guard.
- TypeScript, ESLint (**zero warnings**) and the production **Webpack** build pass. Final build: **`MElohL4b80_TWgMsVzk5z`**; all **188** captured build inputs still match their frozen hashes.
- Chrome **158.0.8127.37** passed **35 broad check groups / 125 local screenshots** on build `M7n1qAG5mzViFZMEwTScV`. This includes Customer regression, exact navigation/return, reviewed Apply and pending isolation, catalogue/persistence/Undo safeguards, linked model/tools and all four viewport sizes.
- After the final two engine-only calculation changes (restrict intentional occlusion to explicitly rigid drawers; count source-validated WR values in printed core coverage), **six focused check groups / 28 local screenshots** pass on the final build. Actual sixteen-sheet SVG line/text output matches the same downloaded vector PDF, with correct physical page sizes and no raster-image objects. Workshop/Detailed/Custom downloads contain **12/17/16** pages. Both browser runs report **zero page, console and network errors**. The two build scopes are deliberately distinguished in the receipt.
- Eight reviewed source/paper cases pass their separately adopted correction fixtures and exact before/after engineering invariants. Their assembly diagnostics contain **zero unintended overlaps, unexpected concealments or insufficient paper clearances**; reference EA retains **four intentional internal-front occlusions**. Conservative print-review findings are zero. Sparse-view composition findings remain explicitly recorded for three-drawer CS, A4 CS and A2 DS.
- The three-drawer SC case retains its existing **three deferred component-label diagnostics** for `chest/drawer-1/rear`, `chest/carcass/back` and `chest/carcass/base`. Required relationship values remain covered; these contextual label limitations are not reported as resolved by an exploded-layout fix.
- Actual before/after PDF renders were inspected, including reference packages, the same CP-002 between purposes, front order, table reservation, non-default drawers and supported papers. Eight representative pages from the final **browser downloads** were additionally rendered at 144 dpi and inspected. The 12-page repository gallery uses separately identified controlled exports; full browser and API artifacts remain local.
- All **109 protected inherited source files** (9 furniture, 18 manufacturing, 1 project, 76 application components, 5 Customer engine files) match checkpoint bytes. The 116-entry feature ledger, original Customer/purpose/9C presentation fixtures, historical 9C evidence and `.gitignore` remain unchanged. `git diff --check` and gallery link checks pass. No commit or push occurred.

The [machine receipt](ux-5ux9c1/validation.json) includes test/build log hashes, actual browser build identities/scopes, source protection, package counts, numerical invariants, diagnostics and local artifact locations. The remaining gate is the product owner's visual acceptance, followed by Phase 5UX.10A under its existing viewer-only movement contract.
